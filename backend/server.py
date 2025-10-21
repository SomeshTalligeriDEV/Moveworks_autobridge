from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone
import json
import yaml

# Import custom modules
from connector_generator import ConnectorGenerator
from connector_tester import ConnectorTester
from moveworks_integrator import MoveworksIntegrator
from storage_handler import StorageHandler

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize services
storage = StorageHandler()
generator = ConnectorGenerator()
tester = ConnectorTester()
integrator = MoveworksIntegrator()

# Create the main app
app = FastAPI(title="AutoBridge AI", version="1.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Pydantic Models
class AnalyzeRequest(BaseModel):
    api_url: Optional[str] = None
    openapi_json: Optional[Dict[str, Any]] = None
    db_schema: Optional[str] = None
    name: str = "API Connector"


class AnalyzeResponse(BaseModel):
    name: str
    base_url: str
    auth_type: str
    endpoints: List[Dict[str, Any]]
    metadata: Dict[str, Any]


class GenerateYamlRequest(BaseModel):
    parsed_schema: Dict[str, Any]


class GenerateYamlResponse(BaseModel):
    yaml_content: str
    connector_id: str
    preview: Dict[str, Any]


class TestConnectorRequest(BaseModel):
    yaml_content: str
    use_mock: bool = True


class TestConnectorResponse(BaseModel):
    success: bool
    results: List[Dict[str, Any]]
    errors: List[str]
    metrics: Dict[str, Any]


class DeployRequest(BaseModel):
    yaml_content: str


class DeployResponse(BaseModel):
    success: bool
    deployment_details: Dict[str, Any]


# API Endpoints
@api_router.get("/")
async def root():
    return {"message": "AutoBridge AI - API to Connector Bridge", "version": "1.0"}


@api_router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_api(request: AnalyzeRequest):
    """Analyze API URL, OpenAPI JSON, or DB schema."""
    try:
        parsed_schema = {}
        
        if request.openapi_json:
            # Parse OpenAPI spec
            parsed_schema = parse_openapi_spec(request.openapi_json, request.name)
        
        elif request.api_url:
            # Basic URL analysis
            parsed_schema = parse_api_url(request.api_url, request.name)
        
        elif request.db_schema:
            # Parse DB schema
            parsed_schema = parse_db_schema(request.db_schema, request.name)
        
        else:
            raise HTTPException(status_code=400, detail="Provide api_url, openapi_json, or db_schema")
        
        # Save analysis log
        storage.save_log('analysis', {
            'name': request.name,
            'parsed_schema': parsed_schema
        })
        
        return AnalyzeResponse(**parsed_schema)
    
    except Exception as e:
        logging.error(f"Analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/generate-yaml", response_model=GenerateYamlResponse)
async def generate_yaml(request: GenerateYamlRequest):
    """Generate YAML connector from parsed schema using AI."""
    try:
        # Generate YAML using AI
        yaml_content = await generator.generate_yaml_from_schema(request.parsed_schema)
        
        # Create connector ID
        connector_id = str(uuid.uuid4())[:8]
        
        # Save connector
        storage.save_connector(
            connector_id,
            yaml_content,
            {'name': request.parsed_schema.get('name'), 'source': 'ai_generated'}
        )
        
        # Parse YAML for preview
        preview = yaml.safe_load(yaml_content)
        
        # Save generation log
        storage.save_log('generation', {
            'connector_id': connector_id,
            'name': request.parsed_schema.get('name')
        })
        
        return GenerateYamlResponse(
            yaml_content=yaml_content,
            connector_id=connector_id,
            preview=preview
        )
    
    except Exception as e:
        logging.error(f"Generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/test-connector", response_model=TestConnectorResponse)
async def test_connector(request: TestConnectorRequest):
    """Test connector by executing sample requests."""
    try:
        # Test connector
        test_result = await tester.test_connector(request.yaml_content, request.use_mock)
        
        # Save test log
        storage.save_log('test', {
            'connector_name': test_result.get('connector_name'),
            'success': test_result.get('success'),
            'results': test_result.get('results')
        })
        
        return TestConnectorResponse(
            success=test_result['success'],
            results=test_result.get('results', []),
            errors=test_result.get('errors', []),
            metrics={
                'total_endpoints': test_result.get('total_endpoints', 0),
                'passed': test_result.get('passed', 0),
                'failed': test_result.get('failed', 0)
            }
        )
    
    except Exception as e:
        logging.error(f"Testing error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/deploy-moveworks", response_model=DeployResponse)
async def deploy_moveworks(request: DeployRequest):
    """Deploy connector: Fetch data → ServiceNow → Moveworks enrichment."""
    try:
        # Deploy connector
        deployment_result = await integrator.deploy_connector(request.yaml_content)
        
        # Save deployment log
        storage.save_log('deployment', deployment_result)
        
        return DeployResponse(
            success=deployment_result['success'],
            deployment_details=deployment_result
        )
    
    except Exception as e:
        logging.error(f"Deployment error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/connectors")
async def list_connectors():
    """List all saved connectors."""
    try:
        connectors = storage.list_connectors()
        return {'connectors': connectors}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/logs")
async def get_logs(log_type: Optional[str] = None, limit: int = 50):
    """Get recent logs."""
    try:
        logs = storage.get_recent_logs(log_type, limit)
        return {'logs': logs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Helper functions
def parse_openapi_spec(spec: Dict[str, Any], name: str) -> Dict[str, Any]:
    """Parse OpenAPI specification."""
    endpoints = []
    
    base_url = spec.get('servers', [{}])[0].get('url', '')
    paths = spec.get('paths', {})
    
    for path, methods in paths.items():
        for method, details in methods.items():
            if method.upper() not in ['GET', 'POST', 'PUT', 'DELETE']:
                continue
            
            endpoint = {
                'id': f"{method}_{path.replace('/', '_')}",
                'method': method.upper(),
                'path': path,
                'summary': details.get('summary', ''),
                'params': extract_parameters(details),
                'body_schema': extract_request_body(details)
            }
            endpoints.append(endpoint)
    
    # Determine auth type
    auth_type = 'none'
    if 'securitySchemes' in spec.get('components', {}):
        schemes = spec['components']['securitySchemes']
        if schemes:
            first_scheme = list(schemes.values())[0]
            scheme_type = first_scheme.get('type', 'none')
            if scheme_type == 'http':
                auth_type = first_scheme.get('scheme', 'basic')
            elif scheme_type == 'oauth2':
                auth_type = 'oauth2'
    
    return {
        'name': name,
        'base_url': base_url,
        'auth_type': auth_type,
        'endpoints': endpoints,
        'metadata': {'source': 'openapi', 'version': spec.get('openapi', '3.0')}
    }


def parse_api_url(url: str, name: str) -> Dict[str, Any]:
    """Parse simple API URL."""
    return {
        'name': name,
        'base_url': url,
        'auth_type': 'bearer',
        'endpoints': [
            {
                'id': 'get_data',
                'method': 'GET',
                'path': '/data',
                'params': [],
                'body_schema': {}
            }
        ],
        'metadata': {'source': 'url'}
    }


def parse_db_schema(schema: str, name: str) -> Dict[str, Any]:
    """Parse DB schema (basic SQL parsing)."""
    # Simple table extraction
    tables = []
    lines = schema.split('\n')
    
    for line in lines:
        if 'CREATE TABLE' in line.upper():
            table_name = line.split('CREATE TABLE')[-1].split('(')[0].strip()
            tables.append(table_name)
    
    # Generate REST endpoints for tables
    endpoints = []
    for table in tables:
        endpoints.append({
            'id': f'get_{table}',
            'method': 'GET',
            'path': f'/db/{table}',
            'params': [],
            'body_schema': {}
        })
    
    return {
        'name': name,
        'base_url': 'http://localhost:5001',
        'auth_type': 'none',
        'endpoints': endpoints,
        'metadata': {'source': 'database', 'tables': tables}
    }


def extract_parameters(endpoint_details: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Extract parameters from OpenAPI endpoint."""
    params = []
    for param in endpoint_details.get('parameters', []):
        params.append({
            'name': param.get('name'),
            'type': param.get('schema', {}).get('type', 'string'),
            'required': param.get('required', False),
            'in': param.get('in', 'query')
        })
    return params


def extract_request_body(endpoint_details: Dict[str, Any]) -> Dict[str, Any]:
    """Extract request body schema from OpenAPI endpoint."""
    request_body = endpoint_details.get('requestBody', {})
    content = request_body.get('content', {})
    
    if 'application/json' in content:
        return content['application/json'].get('schema', {})
    
    return {}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
