"""Handle connector and log storage (local JSON/SQLite)."""
import json
import os
from pathlib import Path
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)


class StorageHandler:
    """Handle local storage for connectors and logs."""
    
    def __init__(self, storage_dir: str = '/app/backend/storage'):
        self.storage_dir = Path(storage_dir)
        self.connectors_dir = self.storage_dir / 'connectors'
        self.logs_dir = self.storage_dir / 'logs'
        
        # Create directories
        self.connectors_dir.mkdir(parents=True, exist_ok=True)
        self.logs_dir.mkdir(parents=True, exist_ok=True)
    
    def save_connector(self, connector_id: str, yaml_content: str, metadata: Dict[str, Any]) -> str:
        """Save connector YAML and metadata."""
        try:
            connector_path = self.connectors_dir / f"{connector_id}.yaml"
            metadata_path = self.connectors_dir / f"{connector_id}_meta.json"
            
            # Save YAML
            with open(connector_path, 'w') as f:
                f.write(yaml_content)
            
            # Save metadata
            metadata['saved_at'] = datetime.now(timezone.utc).isoformat()
            metadata['connector_id'] = connector_id
            
            with open(metadata_path, 'w') as f:
                json.dump(metadata, f, indent=2)
            
            logger.info(f"Saved connector: {connector_id}")
            return str(connector_path)
            
        except Exception as e:
            logger.error(f"Error saving connector: {e}")
            raise
    
    def load_connector(self, connector_id: str) -> Optional[Dict[str, Any]]:
        """Load connector YAML and metadata."""
        try:
            connector_path = self.connectors_dir / f"{connector_id}.yaml"
            metadata_path = self.connectors_dir / f"{connector_id}_meta.json"
            
            if not connector_path.exists():
                return None
            
            # Load YAML
            with open(connector_path, 'r') as f:
                yaml_content = f.read()
            
            # Load metadata
            metadata = {}
            if metadata_path.exists():
                with open(metadata_path, 'r') as f:
                    metadata = json.load(f)
            
            return {
                'connector_id': connector_id,
                'yaml_content': yaml_content,
                'metadata': metadata
            }
            
        except Exception as e:
            logger.error(f"Error loading connector: {e}")
            return None
    
    def list_connectors(self) -> List[Dict[str, Any]]:
        """List all saved connectors."""
        try:
            connectors = []
            
            for yaml_file in self.connectors_dir.glob('*.yaml'):
                connector_id = yaml_file.stem
                metadata_path = self.connectors_dir / f"{connector_id}_meta.json"
                
                metadata = {}
                if metadata_path.exists():
                    with open(metadata_path, 'r') as f:
                        metadata = json.load(f)
                
                connectors.append({
                    'connector_id': connector_id,
                    'name': metadata.get('name', connector_id),
                    'created_at': metadata.get('saved_at'),
                    'metadata': metadata
                })
            
            return sorted(connectors, key=lambda x: x.get('created_at', ''), reverse=True)
            
        except Exception as e:
            logger.error(f"Error listing connectors: {e}")
            return []
    
    def save_log(self, log_type: str, log_data: Dict[str, Any]) -> str:
        """Save operation log."""
        try:
            timestamp = datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')
            log_file = self.logs_dir / f"{log_type}_{timestamp}.json"
            
            log_data['timestamp'] = datetime.now(timezone.utc).isoformat()
            log_data['log_type'] = log_type
            
            with open(log_file, 'w') as f:
                json.dump(log_data, f, indent=2)
            
            logger.info(f"Saved log: {log_file.name}")
            return str(log_file)
            
        except Exception as e:
            logger.error(f"Error saving log: {e}")
            raise
    
    def get_recent_logs(self, log_type: Optional[str] = None, limit: int = 50) -> List[Dict[str, Any]]:
        """Get recent logs."""
        try:
            logs = []
            
            pattern = f"{log_type}_*.json" if log_type else "*.json"
            
            for log_file in self.logs_dir.glob(pattern):
                try:
                    with open(log_file, 'r') as f:
                        log_data = json.load(f)
                        logs.append(log_data)
                except:
                    continue
            
            # Sort by timestamp
            logs.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
            
            return logs[:limit]
            
        except Exception as e:
            logger.error(f"Error getting logs: {e}")
            return []
