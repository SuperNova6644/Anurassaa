/**
 * MongoDB Database Collection Schema & Validation Script for Anurassaa Sample Requests
 *
 * Execution instructions:
 * 1. Open mongosh (MongoDB Shell) or MongoDB Compass.
 * 2. Select or create your database: `use anurassaa_db;`
 * 3. Run this script to create the `sample_requests` collection with strict JSON Schema validation.
 */

db.createCollection("sample_requests", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "fullName",
        "email",
        "sampleType",
        "quantity",
        "acceptedPrivacy",
        "status",
        "createdAt",
        "updatedAt",
      ],
      properties: {
        _id: {
          bsonType: "objectId",
          description: "Unique auto-generated document identifier",
        },
        fullName: {
          bsonType: "string",
          minLength: 2,
          maxLength: 100,
          description: "Requester full name (2-100 chars)",
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "Valid work or personal email address",
        },
        company: {
          bsonType: "string",
          maxLength: 120,
          description: "Optional organization or food brand name",
        },
        sampleType: {
          enum: [
            "clean-protein-isolate",
            "textured-plant-protein",
            "rd-formulation-kit",
            "bulk-commercial",
            "general",
          ],
          description: "Requested ingredient sample category",
        },
        quantity: {
          enum: ["100g-sample", "500g-eval", "2kg-pilot", "custom"],
          description: "Requested evaluation sample weight tier",
        },
        notes: {
          bsonType: "string",
          maxLength: 1000,
          description: "Optional formulation notes or shipping instructions",
        },
        acceptedPrivacy: {
          bsonType: "bool",
          description: "Whether the user consented to contact regarding sample fulfillment",
        },
        source: {
          bsonType: "string",
          description: "UI entry point identifier",
        },
        status: {
          enum: ["pending", "approved", "shipped", "contacted"],
          description: "Sample fulfillment workflow status",
        },
        ipAddress: {
          bsonType: ["string", "null"],
          description: "Client IP address for abuse prevention",
        },
        userAgent: {
          bsonType: ["string", "null"],
          description: "Client user agent string",
        },
        createdAt: {
          bsonType: "date",
          description: "Record creation timestamp",
        },
        updatedAt: {
          bsonType: "date",
          description: "Record last update timestamp",
        },
      },
    },
  },
  validationLevel: "moderate",
  validationAction: "error",
});

db.sample_requests.createIndex(
  { email: 1, createdAt: -1 },
  { name: "idx_sample_email_createdAt" }
);

db.sample_requests.createIndex(
  { status: 1, createdAt: -1 },
  { name: "idx_sample_status_createdAt" }
);

print("MongoDB schema for 'sample_requests' successfully created with validation and indexes.");
