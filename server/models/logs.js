const mongoose = require("mongoose");

const scanLogSchema = new mongoose.Schema({
  scanId: { type: Number, required: true },
  fileResults: [{ fileName: String, issues: Number, durationMs: Number }],
  changedFiles: [String],
  createdAt: { type: Date, default: Date.now },
});

const apiLogSchema = new mongoose.Schema({
  endpoint: String,
  requestData: mongoose.Schema.Types.Mixed,
  responseData: mongoose.Schema.Types.Mixed,
  statusCode: Number,
  createdAt: { type: Date, default: Date.now },
});

const toolRunSchema = new mongoose.Schema({
  command: String,
  args: [String],
  exitCode: Number,
  stdout: String,
  stderr: String,
  createdAt: { type: Date, default: Date.now },
});

const applyLogSchema = new mongoose.Schema({
  userId: Number,
  suggestionId: Number,
  branchName: String,
  prUrl: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = {
  ScanLog: mongoose.model("ScanLog", scanLogSchema),
  ApiLog: mongoose.model("ApiLog", apiLogSchema),
  ToolRun: mongoose.model("ToolRun", toolRunSchema),
  ApplyLog: mongoose.model("ApplyLog", applyLogSchema),
};
