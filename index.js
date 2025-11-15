import Fastify from "fastify";
import cookie from "@fastify/cookie";
import session from "@fastify/session";
import formbody from "@fastify/formbody";
import view from "@fastify/view";
import flash from "@fastify/flash";
import ejs from "ejs";

const USERS = new Map();
const POSTS = [];

const fastify = Fastify({
  logger: true,
});
fastify.register(cookie);
fastify.register(session, {
  secret: 'PLEASE DO NOT LEAK THIS ON YOUTUBE',
  cookie: {  
    secure: false,
    httpOnly: false
  },
  saveUninitialized: true,
});
fastify.register(formbody);
fastify.register(flash, {
  prefix: "/",
});
fastify.register(view, {
  engine: {
    ejs: ejs,
  },
  root: "views",
});

const loginRequiredOptions = {
  preHandler: (req, reply, done) => {
    if (!req.session.user) {
      reply.redirect("/login");
      return;
    }
    done();
  },
};

fastify.get("/", loginRequiredOptions, (req, reply) => reply.view("index.ejs", {
    warning: reply.flash("warning"),
  })
);


fastify.get("/login", (_req, reply) =>
  reply.view("login.ejs", { warning: reply.flash("warning") })
);
fastify.get("/register", (_req, reply) =>
  reply.view("register.ejs", { warning: reply.flash("warning") })
);
fastify.get("/create", loginRequiredOptions, (_req, reply) =>
  reply.view("create.ejs", { warning: reply.flash("warning") })
);
fastify.get("/view/:id", loginRequiredOptions, (_req, reply) =>
  reply.view("view.ejs", { warning: reply.flash("warning") })
);

fastify.post("/login", (req, reply) => {
  const { username, password } = req.body;

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    username.length === 0 ||
    password.length === 0
  ) {
    req.flash("warning", ["ユーザー名かパスワードが入力されていません"]);
    reply.view("register.ejs");
    return;
  }

  const user = USERS.get(username);
  if (!user || user.password !== password) {
    req.flash("warning", ["ユーザー名かパスワードが間違っています"]);
    reply.redirect("/login");
    return;
  }
  req.session.user = user;
  reply.redirect("/");
});

fastify.post("/register", (req, reply) => {
  const { username, password } = req.body;

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    username.length === 0 ||
    password.length === 0
  ) {
    req.flash("warning", ["ユーザー名かパスワードが入力されていません"]);
    reply.view("register.ejs");
    return;
  }

  if (USERS.get(username)) {
    req.flash("warning", ["そのユーザー名はすでに利用されています"]);
    reply.view("register.ejs");
    return;
  }
  const user = { username, password };
  USERS.set(username, user);
  req.session.user = user;
  reply.redirect("/");
});

fastify.get("/logout", (req, reply) => {
  req.session.destroy();
  reply.redirect("/login");
});

const apiOptions = {
  preHandler: (req, reply, done) => {
    if (!req.session.user) {
      reply.code(401).send({ error: "Unauthorized" });
      return;
    }
    done();
  },
};
fastify.get("/api/post", apiOptions, async (req, reply) => {
  return reply.code(201).send(POSTS.slice(-20));
});
fastify.get("/api/post/:id", apiOptions, async (req, reply) => {
  const { id } = req.params;
  const post = POSTS[parseInt(id, 10)];

  if(!post) {
    return reply.code(404).send({ error: "not found"})
  }

  return reply.code(201).send(post);
});

const postSchema = {
  body: {
    type: "object",
    required: ["title", "content"],
    properties: {
      title: { type: "string" },
      content: { type: "string" },
    },
  },
};

fastify.post(
  "/api/post",
  { ...apiOptions, schema: postSchema },
  async (req, reply) => {
    const { title, content } = req.body;
    const id = POSTS.length;
    const post = { id, title, content, author: req.session.user.username };
    POSTS.push(post);
    return reply.code(201).send(post);
  }
);

fastify.listen({ port: 3000 }, (err, address) => {
  if (err) throw err;
  fastify.log.info(`server listening on ${address}`);
});
