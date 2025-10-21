// Message parser - routes user intents to actions
// Hackathon flex: Pattern matching beats full NLP here

class MessageParser {
  constructor(actionProvider) {
    this.actionProvider = actionProvider;
  }

  parse(message) {
    const lowerMsg = message.toLowerCase();

    // ServiceNow incident creation
    if (lowerMsg.includes('incident') || lowerMsg.includes('create ticket')) {
      this.actionProvider.handleIncidentCreate(message);
      return;
    }

    // Connector testing
    if (lowerMsg.includes('test') && (lowerMsg.includes('connector') || lowerMsg.includes('yaml'))) {
      this.actionProvider.handleTestConnector();
      return;
    }

    // YAML help
    if (lowerMsg.includes('yaml') || lowerMsg.includes('validation') || lowerMsg.includes('error')) {
      this.actionProvider.handleYamlHelp(message);
      return;
    }

    // Moveworks enrichment
    if (lowerMsg.includes('enrich') || lowerMsg.includes('moveworks')) {
      this.actionProvider.handleEnrichment(message);
      return;
    }

    // Deployment
    if (lowerMsg.includes('deploy')) {
      this.actionProvider.handleDeploy();
      return;
    }

    // Workflow guidance
    if (lowerMsg.includes('how') || lowerMsg.includes('guide') || lowerMsg.includes('help')) {
      this.actionProvider.handleWorkflowGuide();
      return;
    }

    // Easter egg - 10% chance of fun reply
    if (Math.random() < 0.1) {
      this.actionProvider.handleFunResponse(message);
      return;
    }

    // Fallback
    this.actionProvider.handleGenericResponse(message);
  }
}

export default MessageParser;
