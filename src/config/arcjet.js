import arcjet from "@arcjet/node";

// Only configure the Arcjet client with the key; do not set global rules.
const aj = arcjet({
  key: process.env.ARCJET_KEY,
  rules: [], // Provide an empty rules array to avoid .flat(1) on undefined
});

export default aj;