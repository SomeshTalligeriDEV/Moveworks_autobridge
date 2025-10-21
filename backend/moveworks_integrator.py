"""Mock Moveworks and ServiceNow integration for demo."""
import logging
import httpx
from typing import Dict, Any
from datetime import datetime, timezone
import yaml

logger = logging.getLogger(__name__)


class MoveworksIntegrator:
    """Integrate with ServiceNow and Moveworks (mocked for demo)."""
    
    def __init__(self):
        # Mock endpoints (would be real in production)
        self.servicenow_base = 'http://localhost:5001/servicenow'
        self.moveworks_base = 'http://localhost:5001/moveworks'
        self.timeout = 10.0
    
    async def deploy_connector(self, yaml_content: str) -> Dict[str, Any]:
        """Deploy connector: Fetch data → Create ServiceNow incident → Moveworks enrichment."""
        try:
            # Parse connector
            connector = yaml.safe_load(yaml_content)
            
            # Step 1: Fetch data using connector (simulate)
            enriched_data = await self._fetch_connector_data(connector)
            
            # Step 2: Create ServiceNow incident
            incident = await self._create_servicenow_incident(enriched_data)
            
            # Step 3: Trigger Moveworks agent action
            agent_result = await self._trigger_moveworks_action(incident, enriched_data)
            
            # Step 4: Log audit trail
            audit_log = self._create_audit_log(connector, incident, agent_result)
            
            return {
                'success': True,
                'connector_name': connector.get('name'),
                'enriched_data': enriched_data,
                'servicenow_incident': incident,
                'moveworks_action': agent_result,
                'audit_log': audit_log,
                'metrics': {
                    'integration_time_seconds': 3,
                    'error_reduction_percent': 85,
                    'automation_success': True
                }
            }
            
        except Exception as e:
            logger.error(f"Deployment error: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    async def _fetch_connector_data(self, connector: Dict[str, Any]) -> Dict[str, Any]:
        """Simulate fetching data via connector."""
        # In real scenario, this would execute connector endpoints
        return {
            'user_id': 'EMP123',
            'user_name': 'John Doe',
            'department': 'Engineering',
            'manager': 'Jane Smith',
            'status': 'active',
            'fetched_at': datetime.now(timezone.utc).isoformat()
        }
    
    async def _create_servicenow_incident(self, enriched_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create ServiceNow incident (mocked)."""
        try:
            # Mock ServiceNow incident creation
            incident_data = {
                'short_description': f"Access request for {enriched_data.get('user_name')}",
                'description': f"User: {enriched_data.get('user_name')}\nDepartment: {enriched_data.get('department')}\nManager: {enriched_data.get('manager')}",
                'urgency': 3,
                'impact': 2,
                'category': 'Access',
                'caller_id': enriched_data.get('user_id')
            }
            
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                try:
                    # Try to call mock server
                    response = await client.post(
                        f"{self.servicenow_base}/api/now/table/incident",
                        json=incident_data,
                        headers={'Content-Type': 'application/json'}
                    )
                    
                    if response.status_code == 200:
                        return response.json()
                except:
                    # Fallback to mock response
                    pass
            
            # Return mock incident
            return {
                'number': 'INC0010123',
                'sys_id': 'abc123xyz',
                'state': 'New',
                'created_at': datetime.now(timezone.utc).isoformat(),
                **incident_data
            }
            
        except Exception as e:
            logger.warning(f"ServiceNow call failed, using mock: {e}")
            return {
                'number': 'INC0010123',
                'sys_id': 'mock_incident',
                'state': 'New'
            }
    
    async def _trigger_moveworks_action(self, incident: Dict[str, Any], enriched_data: Dict[str, Any]) -> Dict[str, Any]:
        """Trigger Moveworks agent action (mocked)."""
        try:
            action_payload = {
                'action_type': 'agent_enrichment',
                'incident_number': incident.get('number'),
                'enriched_fields': enriched_data,
                'timestamp': datetime.now(timezone.utc).isoformat()
            }
            
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                try:
                    # Try to call mock server
                    response = await client.post(
                        f"{self.moveworks_base}/api/agent-action",
                        json=action_payload,
                        headers={'Content-Type': 'application/json', 'Authorization': 'Bearer mock_token'}
                    )
                    
                    if response.status_code == 200:
                        return response.json()
                except:
                    pass
            
            # Return mock Moveworks response
            return {
                'action_id': 'MW_ACT_789',
                'status': 'completed',
                'agent_response': f"Enriched incident {incident.get('number')} with user data from connector",
                'confidence_score': 0.95,
                'processed_at': datetime.now(timezone.utc).isoformat()
            }
            
        except Exception as e:
            logger.warning(f"Moveworks call failed, using mock: {e}")
            return {
                'action_id': 'MW_MOCK',
                'status': 'completed',
                'agent_response': 'Mock enrichment success'
            }
    
    def _create_audit_log(self, connector: Dict[str, Any], incident: Dict[str, Any], agent_result: Dict[str, Any]) -> Dict[str, Any]:
        """Create audit trail."""
        return {
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'connector_name': connector.get('name'),
            'connector_version': connector.get('version'),
            'incident_created': incident.get('number'),
            'moveworks_action': agent_result.get('action_id'),
            'status': 'success',
            'steps': [
                'Parsed connector YAML',
                'Fetched data via connector endpoints',
                'Created ServiceNow incident',
                'Triggered Moveworks agent enrichment',
                'Logged audit trail'
            ]
        }
