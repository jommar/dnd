// Simple test API endpoint without database dependencies
export default defineEventHandler(() => {
  return {
    success: true,
    message: "Test API endpoint works!",
    timestamp: new Date().toISOString(),
  };
});
