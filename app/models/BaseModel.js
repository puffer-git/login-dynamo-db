const { documentClient } = require("../db/dynamoClient");
const {
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  ScanCommand,
} = require("@aws-sdk/lib-dynamodb");

/**
 * Base model class for DynamoDB operations.
 * Provides common CRUD operations that can be extended by specific models.
 * 
 * This is part of the Model layer in MVC architecture.
 */
class BaseModel {
  constructor(tableName, partitionKey = "id") {
    this.tableName = tableName;
    this.partitionKey = partitionKey;
  }

  /**
   * Get an item by its partition key
   */
  async getById(id) {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.partitionKey]: id,
      },
    };

    const result = await documentClient.send(new GetCommand(params));
    return result.Item || null;
  }

  /**
   * Create a new item
   */
  async create(item) {
    const params = {
      TableName: this.tableName,
      Item: item,
    };

    await documentClient.send(new PutCommand(params));
    return item;
  }

  /**
   * Update an item
   */
  async update(id, updates) {
    const updateExpression = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    Object.keys(updates).forEach((key, index) => {
      const attrName = `#attr${index}`;
      const attrValue = `:val${index}`;
      updateExpression.push(`${attrName} = ${attrValue}`);
      expressionAttributeNames[attrName] = key;
      expressionAttributeValues[attrValue] = updates[key];
    });

    const params = {
      TableName: this.tableName,
      Key: {
        [this.partitionKey]: id,
      },
      UpdateExpression: `SET ${updateExpression.join(", ")}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: "ALL_NEW",
    };

    const result = await documentClient.send(new UpdateCommand(params));
    return result.Attributes;
  }

  /**
   * Delete an item
   */
  async delete(id) {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.partitionKey]: id,
      },
    };

    await documentClient.send(new DeleteCommand(params));
    return { success: true };
  }

  /**
   * Query items by a specific attribute
   */
  async queryByAttribute(attributeName, attributeValue, indexName = null) {
    const params = {
      TableName: this.tableName,
      FilterExpression: `#attr = :val`,
      ExpressionAttributeNames: {
        "#attr": attributeName,
      },
      ExpressionAttributeValues: {
        ":val": attributeValue,
      },
    };

    if (indexName) {
      params.IndexName = indexName;
    }

    const result = await documentClient.send(new ScanCommand(params));
    return result.Items || [];
  }
}

module.exports = BaseModel;
