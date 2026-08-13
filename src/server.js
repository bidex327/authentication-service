require("dotenv").config();

const app = require("./app");
const dbConnect = require("./config/db");

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await dbConnect();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();