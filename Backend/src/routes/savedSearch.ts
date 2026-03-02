import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import * as savedSearchService from "../services/savedSearch.service";

export const savedSearchRouter = Router();
savedSearchRouter.use(authenticate);

const createSchema = z.object({
  state: z.string().optional(),
  city: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
});

savedSearchRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return next(new AppError(400, parsed.error.errors[0].message));
    const search = await savedSearchService.createSavedSearch({
      ...parsed.data,
      userId: req.user!.userId,
    });
    res.status(201).json(search);
  } catch (e) {
    next(e);
  }
});

savedSearchRouter.get("/", async (req, res, next) => {
  try {
    const list = await savedSearchService.getSavedSearchesByUser(req.user!.userId);
    res.json(list);
  } catch (e) {
    next(e);
  }
});

savedSearchRouter.delete("/:id", async (req, res, next) => {
  try {
    await savedSearchService.deleteSavedSearch(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
