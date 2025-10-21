// Chatbot config - the brain behind AutoBridge Bot
// Built at 2AM with way too much coffee ☕

import { createChatBotMessage } from 'react-chatbot-kit';
import React from 'react';
import { Sparkles } from 'lucide-react';

// Custom avatar - Moveworks violet vibes
const BotAvatar = () => (
  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-moveworks-violet to-moveworks-blue flex items-center justify-center">
    <Sparkles className="w-5 h-5 text-white" />
  </div>
);

const config = {
  botName: 'AutoBridge Bot',
  initialMessages: [
    createChatBotMessage(
      "Hey! I'm your AutoBridge assistant ✨ I can help with:",
      {}
    ),
    createChatBotMessage(
      "• Creating ServiceNow incidents\n• Testing connectors\n• YAML troubleshooting\n• Moveworks enrichment\n\nWhat do you need?",
      {}
    ),
  ],
  customComponents: {
    botAvatar: () => <BotAvatar />,
  },
  customStyles: {
    botMessageBox: {
      backgroundColor: '#8300E6',
    },
    chatButton: {
      backgroundColor: '#8300E6',
    },
  },
};

export default config;
