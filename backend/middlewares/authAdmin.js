import jwt from "jsonwebtoken";

// Admin authentication middleware
const authAdmin = async (req, res, next) => {
  try {
    const { atoken } = req.headers; //Admin Token
    if (!atoken) {
      return res.json({
        success: false,
        message: "Unauthorized, please login again",
      });
    }
    const decodedToken = jwt.verify(atoken, process.env.JWT_SECRET);
    if (decodedToken.userType !== "admin") {
      return res.json({
        success: false,
        message: "Unauthorized access",
      });
    }
    next(); //
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

export default authAdmin;
