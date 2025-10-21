"""AI-powered YAML connector generator using OpenAI via Emergent LLM key."""
import os
import yaml
import json
from typing import Dict, Any, List
from emergentintegrations.llm.chat import LlmChat, UserMessage
from dotenv import load_dotenv
import logging

load_dotenv()
logger = logging.getLogger(__name__)


class ConnectorGenerator:
    """Generate YAML connectors from API schemas using AI."""
    
    def __init__(self):
        self.api_key = os.getenv('EMERGENT_LLM_KEY')
        if not self.api_key:
            raise ValueError("EMERGENT_LLM_KEY not found in environment")
    
    async def generate_yaml_from_schema(self, parsed_schema: Dict[str, Any]) -> str:
        """Generate YAML connector from parsed API schema using AI."""
        try:
            # Create AI chat instance
            chat = LlmChat(
                api_key=self.api_key,
                session_id=f"yaml-gen-{parsed_schema.get('name', 'unknown')}",
                system_message="You are an expert in creating Moveworks-compatible YAML connectors. Generate well-structured YAML with proper auth, endpoints, and action mappings for agent enrichment."
            ).with_model("openai", "gpt-4o-mini")
            
            # Construct prompt
            prompt = self._build_generation_prompt(parsed_schema)
            
            # Generate YAML
            user_message = UserMessage(text=prompt)
            response = await chat.send_message(user_message)
            
            # Extract YAML from response
            yaml_content = self._extract_yaml_from_response(response)
            
            # Validate YAML
            yaml.safe_load(yaml_content)
            
            logger.info(f"Successfully generated YAML for {parsed_schema.get('name')}")
            return yaml_content
            
        except Exception as e:
            logger.error(f"Error generating YAML: {e}")
            raise
    
    def _build_generation_prompt(self, schema: Dict[str, Any]) -> str:
        """Build AI prompt for YAML generation."""
        schema_json = json.dumps(schema, indent=2)
        
        return f"""Convert this API schema to a Moveworks-compatible YAML connector with action mappings for agent enrichment.

API Schema:
{schema_json}

Generate a YAML connector with this exact structure:
```yaml
name: string  # Descriptive name
version: "1.0"
base_url: string  # Base API URL
auth:
  type: "basic|bearer|oauth2|none"
  credentials_env: "AUTH_TOKEN"  # Environment variable name
endpoints:
  - id: string  # Unique endpoint ID
    method: "GET|POST|PUT|DELETE"
    path: string  # e.g., /employees/{{id}}
    params:
      - name: string
        type: string|number|boolean
        required: bool
    body_schema:
      type: object
      properties: {{}}
    response_mapping:
      fields:
        - source: "response.data.field"
          target: "agent.enriched_field"
    action_mapping:
      triggers: ["incident_create", "query_enrich"]
      output_format: "json|text"
```

IMPORTANT:
- Only output the YAML, no explanations
- Use smart field mappings for Moveworks agent enrichment
- Infer authentication type from schema
- Map response fields to agent-friendly names
- Include relevant action triggers

YAML:"""
    
    def _extract_yaml_from_response(self, response: str) -> str:
        """Extract YAML content from AI response."""
        # Remove markdown code blocks if present
        if "```yaml" in response:
            start = response.find("```yaml") + 7
            end = response.find("```", start)
            yaml_content = response[start:end].strip()
        elif "```" in response:
            start = response.find("```") + 3
            end = response.find("```", start)
            yaml_content = response[start:end].strip()
        else:
            yaml_content = response.strip()
        
        return yaml_content
    
    def generate_yaml_fallback(self, schema: Dict[str, Any]) -> str:
        """Fallback YAML generation without AI (basic template)."""
        connector = {
            'name': schema.get('name', 'API Connector'),
            'version': '1.0',
            'base_url': schema.get('base_url', ''),
            'auth': {
                'type': schema.get('auth_type', 'none'),
                'credentials_env': 'API_AUTH_TOKEN'
            },
            'endpoints': []
        }
        
        # Add endpoints
        for endpoint in schema.get('endpoints', []):
            ep = {
                'id': endpoint.get('id', 'endpoint_1'),
                'method': endpoint.get('method', 'GET'),
                'path': endpoint.get('path', '/'),
                'params': endpoint.get('params', []),
                'response_mapping': {
                    'fields': [
                        {'source': 'response.data', 'target': 'agent.data'}
                    ]
                },
                'action_mapping': {
                    'triggers': ['query_enrich'],
                    'output_format': 'json'
                }
            }
            connector['endpoints'].append(ep)
        
        return yaml.dump(connector, default_flow_style=False, sort_keys=False)
