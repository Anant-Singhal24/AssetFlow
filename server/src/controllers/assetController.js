const Asset = require('../models/Asset');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const q = {};
  if (search) q.$or = [
    { name: new RegExp(search, 'i') },
    { sku: new RegExp(search, 'i') },
    { description: new RegExp(search, 'i') },
  ];
  if (category) q.category = category;
  const assets = await Asset.find(q).sort({ createdAt: -1 });
  res.json({ assets });
});

exports.categories = asyncHandler(async (_req, res) => {
  const cats = await Asset.distinct('category');
  res.json({ categories: cats });
});

exports.get = asyncHandler(async (req, res) => {
  const asset = await Asset.findById(req.params.id);
  if (!asset) throw new ApiError(404, 'Asset not found');
  res.json({ asset });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, category, description, sku, totalQuantity, condition, image } = req.body;
  const asset = await Asset.create({
    name,
    category,
    description,
    sku,
    totalQuantity,
    availableQuantity: totalQuantity,
    condition,
    image,
    createdBy: req.user._id,
  });
  await AuditLog.create({
    actor: req.user._id,
    action: 'asset.create',
    entityType: 'Asset',
    entityId: asset._id,
    metadata: { name: asset.name, totalQuantity },
  });
  res.status(201).json({ asset });
});

exports.update = asyncHandler(async (req, res) => {
  const asset = await Asset.findById(req.params.id);
  if (!asset) throw new ApiError(404, 'Asset not found');
  const { name, category, description, sku, totalQuantity, condition, image } = req.body;

  if (typeof totalQuantity === 'number') {
    const diff = totalQuantity - asset.totalQuantity;
    asset.totalQuantity = totalQuantity;
    asset.availableQuantity = Math.max(0, asset.availableQuantity + diff);
  }
  if (name !== undefined) asset.name = name;
  if (category !== undefined) asset.category = category;
  if (description !== undefined) asset.description = description;
  if (sku !== undefined) asset.sku = sku;
  if (condition !== undefined) asset.condition = condition;
  if (image !== undefined) asset.image = image;
  await asset.save();
  await AuditLog.create({
    actor: req.user._id,
    action: 'asset.update',
    entityType: 'Asset',
    entityId: asset._id,
    metadata: { name: asset.name },
  });
  res.json({ asset });
});

exports.remove = asyncHandler(async (req, res) => {
  const asset = await Asset.findByIdAndDelete(req.params.id);
  if (!asset) throw new ApiError(404, 'Asset not found');
  await AuditLog.create({
    actor: req.user._id,
    action: 'asset.delete',
    entityType: 'Asset',
    entityId: asset._id,
    metadata: { name: asset.name },
  });
  res.json({ ok: true });
});
