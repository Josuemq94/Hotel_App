function dateOffset(offsetDays) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function dateRange(offsetDays, nights) {
  return {
    checkIn: dateOffset(offsetDays),
    checkOut: dateOffset(offsetDays + nights),
  };
}

module.exports = { dateOffset, dateRange };
