const { verifySignUp } = require("../middlewares");
const controller = require("../controllers/auth.controller");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  /**
   * @swagger
   * /api/auth/signup:
   *   post:
   *     summary: Register a new user
   *     tags: [Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               username:
   *                 type: string
   *                 example: alice
   *               email:
   *                 type: string
   *                 example: alice@example.com
   *               password:
   *                 type: string
   *                 example: 123456
   *               roles:
   *                 type: array
   *                 items:
   *                   type: string
   *                 example: ["user"]
   *     responses:
   *       200:
   *         description: User registered successfully
   *       400:
   *         description: Invalid input
   */
  app.post(
    "/api/auth/signup",
    [
      verifySignUp.checkDuplicateUsernameOrEmail,
      verifySignUp.checkRolesExisted
    ],
    controller.signup
  );

  /**
   * @swagger
   * /api/auth/signin:
   *   post:
   *     summary: Login and return a JWT token
   *     tags: [Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               username:
   *                 type: string
   *                 example: alice
   *               password:
   *                 type: string
   *                 example: 123456
   *     responses:
   *       200:
   *         description: Authenticated successfully
   *       401:
   *         description: Unauthorized / Invalid credentials
   */
  app.post("/api/auth/signin", controller.signin);
};

