const { authJwt } = require("../middlewares");
const controller = require("../controllers/user.controller");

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
   * /api/test/all:
   *   get:
   *     summary: Public content (no authentication required)
   *     tags: [Test]
   *     responses:
   *       200:
   *         description: Returns public content
   */
  app.get("/api/test/all", controller.allAccess);

  /**
   * @swagger
   * /api/test/user:
   *   get:
   *     summary: User content (requires ROLE_USER, ROLE_MODERATOR, or ROLE_ADMIN)
   *     tags: [Test]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Returns user content
   *       401:
   *         description: Unauthorized / Invalid token
   */
  app.get("/api/test/user", [authJwt.verifyToken], controller.userBoard);

  /**
   * @swagger
   * /api/test/mod:
   *   get:
   *     summary: Moderator content (requires ROLE_MODERATOR)
   *     tags: [Test]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Returns moderator content
   *       403:
   *         description: Forbidden (not a moderator)
   *       401:
   *         description: Unauthorized / Invalid token
   */
  app.get(
    "/api/test/mod",
    [authJwt.verifyToken, authJwt.isModerator],
    controller.moderatorBoard
  );

  /**
   * @swagger
   * /api/test/admin:
   *   get:
   *     summary: Admin content (requires ROLE_ADMIN)
   *     tags: [Test]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Returns admin content
   *       403:
   *         description: Forbidden (not an admin)
   *       401:
   *         description: Unauthorized / Invalid token
   */
  app.get(
    "/api/test/admin",
    [authJwt.verifyToken, authJwt.isAdmin],
    controller.adminBoard
  );
};

