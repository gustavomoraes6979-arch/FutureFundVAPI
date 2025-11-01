// scenarios.js
module.exports = [
  {
    appointment_id: "1234",
    action: "cancel_appointment",
    reason: "client requested cancellation",
    status: "cancelled"
  },
  {
    appointment_id: "5678",
    action: "reschedule_appointment",
    reason: "client requested reschedule",
    status: "scheduled"
  },
  {
    appointment_id: "9012",
    action: "cancel_appointment",
    reason: "client no-show",
    status: "cancelled"
  },
  {
    appointment_id: "3456",
    action: "reschedule_appointment",
    reason: "client requested earlier slot",
    status: "scheduled"
  },
  {
    appointment_id: "7890",
    action: "cancel_appointment",
    reason: "duplicate booking",
    status: "cancelled"
  },
  {
    appointment_id: "1122",
    action: "reschedule_appointment",
    reason: "client requested later slot",
    status: "scheduled"
  },
  {
    appointment_id: "3344",
    action: "cancel_appointment",
    reason: "client unavailable",
    status: "cancelled"
  },
  {
    appointment_id: "5566",
    action: "reschedule_appointment",
    reason: "internal reschedule",
    status: "scheduled"
  },
  {
    appointment_id: "7788",
    action: "cancel_appointment",
    reason: "client requested refund",
    status: "cancelled"
  },
  {
    appointment_id: "9900",
    action: "reschedule_appointment",
    reason: "client requested weekend slot",
    status: "scheduled"
  }
];
