"""Mock MCP server for legacy API/DB endpoints."""
from flask import Flask, jsonify, request
from flask_cors import CORS
import logging

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Mock data
MOCK_EMPLOYEES = [
    {'id': '123', 'name': 'John Doe', 'email': 'john.doe@company.com', 'department': 'Engineering', 'manager': 'Jane Smith', 'status': 'active'},
    {'id': '124', 'name': 'Alice Johnson', 'email': 'alice.j@company.com', 'department': 'HR', 'manager': 'Bob Brown', 'status': 'active'},
    {'id': '125', 'name': 'Bob Wilson', 'email': 'bob.w@company.com', 'department': 'Sales', 'manager': 'Carol White', 'status': 'active'},
]

MOCK_DEPARTMENTS = [
    {'id': '1', 'name': 'Engineering', 'manager': 'Jane Smith', 'employee_count': 50},
    {'id': '2', 'name': 'HR', 'manager': 'Bob Brown', 'employee_count': 10},
    {'id': '3', 'name': 'Sales', 'manager': 'Carol White', 'employee_count': 30},
]


# Legacy DB endpoints
@app.route('/db/employees', methods=['GET'])
def get_employees():
    """Mock: Get all employees."""
    return jsonify({'data': MOCK_EMPLOYEES, 'count': len(MOCK_EMPLOYEES)})


@app.route('/db/employees/<employee_id>', methods=['GET'])
def get_employee(employee_id):
    """Mock: Get employee by ID."""
    employee = next((e for e in MOCK_EMPLOYEES if e['id'] == employee_id), None)
    if employee:
        return jsonify({'data': employee})
    return jsonify({'error': 'Employee not found'}), 404


@app.route('/db/departments', methods=['GET'])
def get_departments():
    """Mock: Get all departments."""
    return jsonify({'data': MOCK_DEPARTMENTS, 'count': len(MOCK_DEPARTMENTS)})


# ServiceNow mock endpoints
@app.route('/servicenow/api/now/table/incident', methods=['POST'])
def create_incident():
    """Mock: Create ServiceNow incident."""
    incident_data = request.json
    
    incident = {
        'number': 'INC0010123',
        'sys_id': 'mock_sys_123',
        'state': 'New',
        'short_description': incident_data.get('short_description'),
        'description': incident_data.get('description'),
        'urgency': incident_data.get('urgency', 3),
        'impact': incident_data.get('impact', 2)
    }
    
    logger.info(f"Created mock incident: {incident['number']}")
    return jsonify({'result': incident})


@app.route('/servicenow/api/now/table/incident/<incident_id>', methods=['GET'])
def get_incident(incident_id):
    """Mock: Get incident by ID."""
    incident = {
        'number': incident_id,
        'sys_id': 'mock_sys_123',
        'state': 'In Progress',
        'short_description': 'Access request',
        'assigned_to': 'IT Support'
    }
    return jsonify({'result': incident})


# Moveworks mock endpoints
@app.route('/moveworks/api/agent-action', methods=['POST'])
def moveworks_action():
    """Mock: Moveworks agent action."""
    action_data = request.json
    
    response = {
        'action_id': 'MW_ACT_789',
        'status': 'completed',
        'agent_response': f"Enriched incident {action_data.get('incident_number')} with connector data",
        'confidence_score': 0.95,
        'enriched_fields': action_data.get('enriched_fields', {})
    }
    
    logger.info(f"Processed Moveworks action: {response['action_id']}")
    return jsonify(response)


@app.route('/health', methods=['GET'])
def health():
    """Health check."""
    return jsonify({'status': 'healthy', 'service': 'MCP Mock Server'})


if __name__ == '__main__':
    print("Starting MCP Mock Server on port 5001...")
    app.run(host='0.0.0.0', port=5001, debug=False)
