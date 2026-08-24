import { initialDiseaseCases } from '../data/mockData';

let casesStore = [...initialDiseaseCases];

export const caseService = {
  getCases: async (filters = {}) => {
    let result = [...casesStore];

    if (filters.severity && filters.severity !== 'All') {
      result = result.filter((c) => c.severity === filters.severity.toUpperCase());
    }

    if (filters.status && filters.status !== 'All') {
      result = result.filter((c) => c.status === filters.status.toUpperCase());
    }

    if (filters.species && filters.species !== 'All') {
      result = result.filter((c) => c.patient?.species?.toLowerCase() === filters.species.toLowerCase());
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (c) =>
          c.caseNumber.toLowerCase().includes(q) ||
          c.farmer.name.toLowerCase().includes(q) ||
          c.patient.tagNumber.toLowerCase().includes(q) ||
          c.suspectedDisease.toLowerCase().includes(q)
      );
    }

    return result;
  },

  getCaseById: async (id) => {
    return casesStore.find((c) => c.id === id || c.caseNumber === id || c.caseNumber === `CASE-${id}`);
  },

  acceptCase: async (id) => {
    const caseItem = casesStore.find((c) => c.id === id);
    if (caseItem) {
      caseItem.status = 'ACCEPTED';
      caseItem.timeline.push({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: 'Case Accepted by Dr. Arun Kumar',
      });
    }
    return caseItem;
  },

  transferCase: async (id, targetVetName, reason) => {
    const caseItem = casesStore.find((c) => c.id === id);
    if (caseItem) {
      caseItem.status = 'TRANSFERRED';
      caseItem.assignedVetName = targetVetName;
      caseItem.timeline.push({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: `Case Transferred to ${targetVetName} (${reason || 'Specialist required'})`,
      });
    }
    return caseItem;
  },

  updateCaseStatus: async (id, newStatus, timelineTitle) => {
    const caseItem = casesStore.find((c) => c.id === id);
    if (caseItem) {
      caseItem.status = newStatus;
      caseItem.timeline.push({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: timelineTitle || `Status updated to ${newStatus}`,
      });
    }
    return caseItem;
  },

  addChatMessage: async (id, messageText, senderName = 'Dr. Arun Kumar', isVet = true) => {
    const caseItem = casesStore.find((c) => c.id === id);
    if (caseItem) {
      const newMsg = {
        id: Date.now(),
        sender: senderName,
        isVet,
        text: messageText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      caseItem.chatMessages.push(newMsg);
      return newMsg;
    }
    return null;
  },
};
