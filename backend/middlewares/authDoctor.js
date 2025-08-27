import jwt from "jsonwebtoken";

// Doctor authentication middleware
const authDoctor = async (req, res, next) => {
  try {
    const { dtoken } = req.headers; //Doc Token
    if (!dtoken) {
      return res.json({
        success: false,
        message: "Unauthorized, please login again",
      });
    }
    const decodedToken = jwt.verify(dtoken, process.env.JWT_SECRET);
    req.docId = decodedToken.id;
    next();
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

export default authDoctor;
