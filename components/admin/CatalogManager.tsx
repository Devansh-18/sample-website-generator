'use client';

import React, { useState, useEffect } from 'react';
import {
  BusinessCatalog,
  CatalogCategory,
  CatalogItem,
} from '@/lib/contracts/business.contract';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  UtensilsCrossed,
  Tag,
  DollarSign,
  Link2,
} from 'lucide-react';

interface CatalogManagerProps {
  value?: BusinessCatalog;
  onChange: (catalog: BusinessCatalog) => void;
}

export function CatalogManager({ value, onChange }: CatalogManagerProps) {
  const categories: CatalogCategory[] = value?.categories || [];
  const items: CatalogItem[] = value?.items || [];

  const [suggestedCategories, setSuggestedCategories] = useState<string[]>([]);
  const [selectedPreviousCategory, setSelectedPreviousCategory] = useState<string>('');
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  // Per-category inputs for adding new items
  const [itemNames, setItemNames] = useState<Record<string, string>>({});
  const [itemPrices, setItemPrices] = useState<Record<string, string>>({});
  const [selectedExistingItems, setSelectedExistingItems] = useState<Record<string, string>>({});

  // Fetch previous categories created by the requesting tenant
  useEffect(() => {
    let isMounted = true;
    async function fetchPrevious() {
      try {
        const res = await fetch('/api/catalog/categories');
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setSuggestedCategories(data.categories || []);
          }
        }
      } catch {
        // Soft fail
      }
    }
    fetchPrevious();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: prev[catId] === undefined ? false : !prev[catId],
    }));
  };

  const handleAddCategory = (nameToAdd: string) => {
    const trimmed = nameToAdd.trim();
    if (!trimmed) return;

    // Check if category name already exists in this business
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      alert(`Category "${trimmed}" already exists in this business.`);
      return;
    }

    const newId = `cat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newCat: CatalogCategory = { id: newId, name: trimmed };
    const updatedCategories = [...categories, newCat];

    // Auto-expand new category
    setExpandedCategories((prev) => ({ ...prev, [newId]: true }));
    setNewCategoryName('');
    setSelectedPreviousCategory('');

    onChange({
      categories: updatedCategories,
      items,
    });
  };

  const handleUpdateCategoryName = (catId: string, newName: string) => {
    const updatedCategories = categories.map((c) =>
      c.id === catId ? { ...c, name: newName } : c
    );
    onChange({
      categories: updatedCategories,
      items,
    });
  };

  const handleDeleteCategory = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    if (!cat) return;

    if (!confirm(`Delete category "${cat.name}" and remove its association from items?`)) {
      return;
    }

    const updatedCategories = categories.filter((c) => c.id !== catId);

    // Remove category link from items. If item has no other categories, remove it.
    const updatedItems = items
      .map((it) => ({
        ...it,
        categoryIds: it.categoryIds.filter((id) => id !== catId),
      }))
      .filter((it) => it.categoryIds.length > 0);

    onChange({
      categories: updatedCategories,
      items: updatedItems,
    });
  };

  const handleAddItemToCategory = (catId: string) => {
    const name = (itemNames[catId] || '').trim();
    const price = (itemPrices[catId] || '').trim();

    if (!name || !price) {
      alert('Please enter both item name and price.');
      return;
    }

    // Check if an item with the same name already exists in this business
    const existing = items.find((i) => i.name.toLowerCase() === name.toLowerCase());

    let updatedItems: CatalogItem[];
    if (existing) {
      // If item already exists, just link it to this category if not already linked
      if (existing.categoryIds.includes(catId)) {
        alert(`"${name}" is already in this category.`);
        return;
      }
      updatedItems = items.map((i) =>
        i.id === existing.id
          ? { ...i, price, categoryIds: [...i.categoryIds, catId] }
          : i
      );
    } else {
      const newItemId = `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const newItem: CatalogItem = {
        id: newItemId,
        name,
        price,
        categoryIds: [catId],
      };
      updatedItems = [...items, newItem];
    }

    // Reset inputs
    setItemNames((prev) => ({ ...prev, [catId]: '' }));
    setItemPrices((prev) => ({ ...prev, [catId]: '' }));

    onChange({
      categories,
      items: updatedItems,
    });
  };

  const handleLinkExistingItem = (catId: string, itemId: string) => {
    if (!itemId) return;
    const targetItem = items.find((i) => i.id === itemId);
    if (!targetItem) return;

    if (targetItem.categoryIds.includes(catId)) {
      return;
    }

    const updatedItems = items.map((i) =>
      i.id === itemId
        ? { ...i, categoryIds: [...i.categoryIds, catId] }
        : i
    );

    setSelectedExistingItems((prev) => ({ ...prev, [catId]: '' }));

    onChange({
      categories,
      items: updatedItems,
    });
  };

  const handleUpdateItem = (itemId: string, field: 'name' | 'price', val: string) => {
    const updatedItems = items.map((i) =>
      i.id === itemId ? { ...i, [field]: val } : i
    );
    onChange({
      categories,
      items: updatedItems,
    });
  };

  const handleDeleteItem = (itemId: string, catId?: string) => {
    let updatedItems: CatalogItem[];

    if (catId) {
      // Unlink from this category
      updatedItems = items
        .map((i) =>
          i.id === itemId
            ? { ...i, categoryIds: i.categoryIds.filter((c) => c !== catId) }
            : i
        )
        .filter((i) => i.categoryIds.length > 0);
    } else {
      // Delete item entirely
      updatedItems = items.filter((i) => i.id !== itemId);
    }

    onChange({
      categories,
      items: updatedItems,
    });
  };

  // Filter previous category suggestions to those not yet in this business
  const unusedSuggestions = suggestedCategories.filter(
    (suggested) => !categories.some((c) => c.name.toLowerCase() === suggested.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-emerald-600" />
            <span>Product & Service Catalog / Menu</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Organize business offerings by category. Items can belong to multiple categories (e.g. &quot;Breakfast&quot; and &quot;Best Sellers&quot;).
          </p>
        </div>
      </div>

      {/* Add Category Controls */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <FolderPlus className="w-3.5 h-3.5 text-slate-600" />
          <span>Add Catalog Category</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Option A: Select from previous categories */}
          <div className="flex items-center gap-2">
            <select
              value={selectedPreviousCategory}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedPreviousCategory(val);
                if (val) handleAddCategory(val);
              }}
              className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="" className="text-slate-500">-- Choose From Your Previous Categories --</option>
              {unusedSuggestions.map((catName) => (
                <option key={catName} value={catName} className="text-slate-900">
                  {catName}
                </option>
              ))}
            </select>
          </div>

          {/* Option B: Create new category */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Or type new category name (e.g. Italian Food)"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCategory(newCategoryName);
                }
              }}
              className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleAddCategory(newCategoryName)}
              disabled={!newCategoryName.trim()}
              className="inline-flex items-center space-x-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer shrink-0 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* Categories Accordion */}
      {categories.length === 0 ? (
        <div className="p-8 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-300">
          <p className="text-sm font-medium text-slate-600">No categories added yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Create or select a category above to start adding menu items and prices.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map((cat) => {
            const isExpanded = expandedCategories[cat.id] !== false;
            const categoryItems = items.filter((i) => i.categoryIds.includes(cat.id));
            const availableToLink = items.filter((i) => !i.categoryIds.includes(cat.id));

            return (
              <div
                key={cat.id}
                className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all"
              >
                {/* Category Header */}
                <div className="p-4 bg-slate-50 flex items-center justify-between gap-3 border-b border-slate-200">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className="p-1 hover:bg-slate-200 rounded text-slate-600 cursor-pointer shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>

                    <input
                      type="text"
                      value={cat.name}
                      onChange={(e) => handleUpdateCategoryName(cat.id, e.target.value)}
                      className="font-bold text-sm text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-500 focus:bg-white px-1.5 py-0.5 rounded outline-none flex-1 max-w-xs transition-colors"
                    />

                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 shrink-0">
                      {categoryItems.length} {categoryItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="Delete Category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Category Content */}
                {isExpanded && (
                  <div className="p-4 space-y-4">
                    {/* Existing Items Table/List */}
                    {categoryItems.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-2">
                        No items in this category yet. Add your first item below.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <div className="grid grid-cols-12 gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">
                          <span className="col-span-7">Item Name</span>
                          <span className="col-span-4">Price</span>
                          <span className="col-span-1 text-right">Action</span>
                        </div>

                        {categoryItems.map((item) => (
                          <div
                            key={item.id}
                            className="grid grid-cols-12 gap-2 items-center p-2 rounded-lg bg-slate-50/60 hover:bg-slate-50 border border-slate-100 transition-colors"
                          >
                            <div className="col-span-7">
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) =>
                                  handleUpdateItem(item.id, 'name', e.target.value)
                                }
                                placeholder="Item name"
                                className="w-full text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                              />
                            </div>

                            <div className="col-span-4">
                              <input
                                type="text"
                                value={item.price}
                                onChange={(e) =>
                                  handleUpdateItem(item.id, 'price', e.target.value)
                                }
                                placeholder="$14.00"
                                className="w-full text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                              />
                            </div>

                            <div className="col-span-1 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item.id, cat.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                                title="Remove from category"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Item Form & Link Existing Item */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <p className="text-xs font-bold text-slate-700">Add Item to {cat.name}:</p>

                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-12 sm:col-span-6">
                          <input
                            type="text"
                            placeholder="New item name (e.g. Truffle Pasta)"
                            value={itemNames[cat.id] || ''}
                            onChange={(e) =>
                              setItemNames((prev) => ({ ...prev, [cat.id]: e.target.value }))
                            }
                            className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded-lg px-3 py-2 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                          />
                        </div>

                        <div className="col-span-8 sm:col-span-4">
                          <input
                            type="text"
                            placeholder="Price (e.g. $22.50)"
                            value={itemPrices[cat.id] || ''}
                            onChange={(e) =>
                              setItemPrices((prev) => ({ ...prev, [cat.id]: e.target.value }))
                            }
                            className="w-full text-xs text-slate-900 bg-white border border-slate-300 rounded-lg px-3 py-2 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-2 flex items-center">
                          <button
                            type="button"
                            onClick={() => handleAddItemToCategory(cat.id)}
                            className="w-full inline-flex items-center justify-center space-x-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>

                      {/* Link Existing Item from another category */}
                      {availableToLink.length > 0 && (
                        <div className="flex items-center gap-2 pt-1 text-xs">
                          <span className="text-slate-400 flex items-center gap-1 shrink-0">
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Or link existing item:</span>
                          </span>
                          <select
                            value={selectedExistingItems[cat.id] || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSelectedExistingItems((prev) => ({ ...prev, [cat.id]: val }));
                              if (val) handleLinkExistingItem(cat.id, val);
                            }}
                            className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                          >
                            <option value="" className="text-slate-500">-- Select from other categories --</option>
                            {availableToLink.map((it) => (
                              <option key={it.id} value={it.id} className="text-slate-900">
                                {it.name} ({it.price})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

