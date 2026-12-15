/**
 * Sample local conversations for the BetLink prototype.
 * Messages are never delivered to a real recipient.
 */
window.BetLinkData = window.BetLinkData || {};

window.BetLinkData.conversations = [
  {
    id: "c1",
    participants: ["u1", "u3"],
    propertyId: "p1",
    updatedAt: "2026-02-13T16:40:00",
    messages: [
      {
        id: "m1",
        senderId: "u3",
        text: "Hi Hanna, is the Bole apartment still available for rent?",
        createdAt: "2026-02-13T15:10:00"
      },
      {
        id: "m2",
        senderId: "u1",
        text: "Yes, it is. Would you like to visit this weekend?",
        createdAt: "2026-02-13T15:45:00"
      },
      {
        id: "m3",
        senderId: "u3",
        text: "Saturday afternoon works for me. Thank you!",
        createdAt: "2026-02-13T16:40:00"
      }
    ]
  },
  {
    id: "c2",
    participants: ["u2", "u1"],
    propertyId: "p2",
    updatedAt: "2026-02-10T11:20:00",
    messages: [
      {
        id: "m4",
        senderId: "u1",
        text: "Daniel, we loved the family home photos. Is parking included?",
        createdAt: "2026-02-09T18:00:00"
      },
      {
        id: "m5",
        senderId: "u2",
        text: "Yes, two covered parking spaces are included with the rent.",
        createdAt: "2026-02-10T11:20:00"
      }
    ]
  },
  {
    id: "c3",
    participants: ["u3", "u2"],
    propertyId: "p4",
    updatedAt: "2026-02-14T09:05:00",
    messages: [
      {
        id: "m6",
        senderId: "u2",
        text: "Sara, is the Hawassa studio available from March?",
        createdAt: "2026-02-14T09:05:00"
      }
    ]
  }
];
