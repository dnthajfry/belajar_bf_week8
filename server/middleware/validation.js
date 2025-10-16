/* eslint-disable @typescript-eslint/no-var-requires */
const { z } = require("zod");

function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation error", issues: parsed.error.flatten() });
    }
    next();
  };
}

const productCreateSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().min(1).max(1000),
    price: z.number().positive(),
    image: z.string().trim().min(1).max(500),
    stock: z.number().int().nonnegative(),
    category: z.string().trim().min(1).max(100),
  }),
});

const productUpdateSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).max(1000).optional(),
    price: z.number().positive().optional(),
    image: z.string().trim().min(1).max(500).optional(),
    stock: z.number().int().nonnegative().optional(),
    category: z.string().trim().min(1).max(100).optional(),
  }),
});

const authLoginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6).max(100),
  }),
});

const authRegisterSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6).max(100),
    name: z.string().trim().min(1).max(100),
  }),
});

const createOrderSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          productId: z.string().trim().min(1),
          quantity: z.number().int().positive(),
        })
      )
      .min(1),
  }),
});

module.exports = {
  validate,
  productCreateSchema,
  productUpdateSchema,
  authLoginSchema,
  authRegisterSchema,
  createOrderSchema,
};


