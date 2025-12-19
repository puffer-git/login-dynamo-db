const { documentClient } = require("./dynamoClient");
const BaseModel = require("../models/BaseModel");
const { UserModel, userModel } = require("../models/UserModel");

module.exports = {
  documentClient,
  BaseModel,
  UserModel,
  userModel,
};



