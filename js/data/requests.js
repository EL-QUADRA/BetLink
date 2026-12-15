/**
 * Sample rental inquiries for the BetLink prototype.
 */
window.BetLinkData = window.BetLinkData || {};

window.BetLinkData.requests = [
  {
    id: "r1",
    propertyId: "p1",
    renterId: "u3",
    ownerId: "u1",
    message: "Hello, I am interested in viewing this apartment next week. Is it still available?",
    status: "pending",
    createdAt: "2026-02-13"
  },
  {
    id: "r2",
    propertyId: "p2",
    renterId: "u1",
    ownerId: "u2",
    message: "We are a family of four looking for a long-term rental. Could we schedule a visit?",
    status: "accepted",
    createdAt: "2026-02-09"
  },
  {
    id: "r3",
    propertyId: "p4",
    renterId: "u2",
    ownerId: "u3",
    message: "Is the studio furnished? I would like to rent starting next month.",
    status: "pending",
    createdAt: "2026-02-14"
  },
  {
    id: "r4",
    propertyId: "p5",
    renterId: "u3",
    ownerId: "u2",
    message: "Interested in the villa for a one-year lease. Please share viewing times.",
    status: "declined",
    createdAt: "2026-02-04"
  },
  {
    id: "r5",
    propertyId: "p6",
    renterId: "u4",
    ownerId: "u3",
    message: "Hi, is ETB 12,000 still the monthly rent for this apartment?",
    status: "pending",
    createdAt: "2026-02-15"
  }
];
