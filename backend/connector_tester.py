"""Test YAML connectors with real or mock HTTP requests."""
import yaml
import httpx
import logging
from typing import Dict, Any, List, Optional
import re

logger = logging.getLogger(__name__)


class ConnectorTester:
    """Test connectors by executing HTTP requests."""
    
    def __init__(self):
        self.timeout = 10.0
    
    async def test_connector(self, yaml_content: str, use_mock: bool = False) -> Dict[str, Any]:
        """Test a connector by running sample requests."""
        try:
            # Parse YAML
            connector = yaml.safe_load(yaml_content)
            
            # Validate structure
            if not self._validate_connector(connector):
                return {
                    'success': False,
                    'errors': ['Invalid connector structure'],
                    'results': []
                }
            
            # Test endpoints
            results = []
            errors = []
            
            for endpoint in connector.get('endpoints', []):
                try:
                    result = await self._test_endpoint(
                        connector, endpoint, use_mock
                    )
                    results.append(result)
                    
                    if not result['success']:
                        errors.append(f"Endpoint {endpoint['id']}: {result.get('error', 'Failed')}")
                        
                except Exception as e:
                    error_msg = f"Endpoint {endpoint.get('id', 'unknown')}: {str(e)}"
                    errors.append(error_msg)
                    results.append({
                        'endpoint_id': endpoint.get('id', 'unknown'),
                        'success': False,
                        'error': str(e)
                    })
            
            success = len(errors) == 0
            
            return {
                'success': success,
                'connector_name': connector.get('name', 'Unknown'),
                'total_endpoints': len(connector.get('endpoints', [])),
                'passed': len([r for r in results if r.get('success')]),
                'failed': len([r for r in results if not r.get('success')]),
                'errors': errors,
                'results': results
            }
            
        except yaml.YAMLError as e:
            logger.error(f"YAML parsing error: {e}")
            return {
                'success': False,
                'errors': [f'Invalid YAML: {str(e)}'],
                'results': []
            }
        except Exception as e:
            logger.error(f"Testing error: {e}")
            return {
                'success': False,
                'errors': [str(e)],
                'results': []
            }
    
    def _validate_connector(self, connector: Dict[str, Any]) -> bool:
        """Validate connector structure."""
        required_fields = ['name', 'base_url', 'endpoints']
        return all(field in connector for field in required_fields)
    
    async def _test_endpoint(self, connector: Dict[str, Any], endpoint: Dict[str, Any], use_mock: bool) -> Dict[str, Any]:
        """Test a single endpoint."""
        endpoint_id = endpoint.get('id', 'unknown')
        method = endpoint.get('method', 'GET').upper()
        path = endpoint.get('path', '/')
        
        # Build URL
        base_url = connector.get('base_url', '')
        if use_mock:
            # Use local mock server
            base_url = 'http://localhost:5001'
        
        # Replace path variables with sample values
        url = self._build_url(base_url, path)
        
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                # Prepare request
                headers = self._build_headers(connector)
                params = self._build_params(endpoint)
                
                # Execute request
                if method == 'GET':
                    response = await client.get(url, headers=headers, params=params)
                elif method == 'POST':
                    body = self._build_body(endpoint)
                    response = await client.post(url, headers=headers, json=body)
                elif method == 'PUT':
                    body = self._build_body(endpoint)
                    response = await client.put(url, headers=headers, json=body)
                elif method == 'DELETE':
                    response = await client.delete(url, headers=headers)
                else:
                    return {
                        'endpoint_id': endpoint_id,
                        'success': False,
                        'error': f'Unsupported method: {method}'
                    }
                
                # Check response
                success = 200 <= response.status_code < 300
                
                # Get response preview
                try:
                    response_data = response.json()
                    response_preview = str(response_data)[:500]
                except:
                    response_preview = response.text[:500]
                
                return {
                    'endpoint_id': endpoint_id,
                    'method': method,
                    'url': url,
                    'success': success,
                    'status_code': response.status_code,
                    'response_preview': response_preview,
                    'latency_ms': int(response.elapsed.total_seconds() * 1000)
                }
                
        except httpx.TimeoutException:
            return {
                'endpoint_id': endpoint_id,
                'success': False,
                'error': 'Request timeout'
            }
        except Exception as e:
            return {
                'endpoint_id': endpoint_id,
                'success': False,
                'error': str(e)
            }
    
    def _build_url(self, base_url: str, path: str) -> str:
        """Build full URL, replacing path variables with sample values."""
        # Replace {{var}} or {var} with sample values
        path = re.sub(r'\{\{?(\w+)\}?\}?', lambda m: self._get_sample_value(m.group(1)), path)
        
        return f"{base_url.rstrip('/')}{path}"
    
    def _get_sample_value(self, var_name: str) -> str:
        """Get sample value for path variable."""
        if 'id' in var_name.lower():
            return '123'
        elif 'name' in var_name.lower():
            return 'john-doe'
        else:
            return 'sample'
    
    def _build_headers(self, connector: Dict[str, Any]) -> Dict[str, str]:
        """Build request headers with auth."""
        headers = {'Content-Type': 'application/json'}
        
        auth = connector.get('auth', {})
        auth_type = auth.get('type', 'none')
        
        if auth_type == 'bearer':
            headers['Authorization'] = 'Bearer sample_token'
        elif auth_type == 'basic':
            headers['Authorization'] = 'Basic c2FtcGxlOnRva2Vu'
        
        return headers
    
    def _build_params(self, endpoint: Dict[str, Any]) -> Dict[str, Any]:
        """Build query parameters."""
        params = {}
        for param in endpoint.get('params', []):
            if param.get('required'):
                param_type = param.get('type', 'string')
                if param_type == 'number':
                    params[param['name']] = 123
                elif param_type == 'boolean':
                    params[param['name']] = True
                else:
                    params[param['name']] = 'sample'
        return params
    
    def _build_body(self, endpoint: Dict[str, Any]) -> Dict[str, Any]:
        """Build request body."""
        body_schema = endpoint.get('body_schema', {})
        properties = body_schema.get('properties', {})
        
        body = {}
        for key, prop in properties.items():
            prop_type = prop.get('type', 'string')
            if prop_type == 'string':
                body[key] = 'sample'
            elif prop_type == 'number':
                body[key] = 123
            elif prop_type == 'boolean':
                body[key] = True
        
        return body if body else {'data': 'sample'}
