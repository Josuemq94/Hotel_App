function log(level, event, details = {}) {
  process.stdout.write(
    `${JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      event,
      ...details,
    })}\n`,
  );
}

module.exports = {
  info: (event, details) => log("info", event, details),
  error: (event, details) => log("error", event, details),
};
