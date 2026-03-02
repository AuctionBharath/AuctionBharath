"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listingsApi } from "@/lib/api";
import { CATEGORY_LABELS, AuctionCategory } from "@/types";

interface FilterSidebarProps {
  filters: Record<string, string>;
  onFiltersChange: (f: Record<string, string>) => void;
}

export function FilterSidebar({ filters, onFiltersChange }: FilterSidebarProps) {
  const [search, setSearch] = useState(filters.search || "");
  const [category, setCategory] = useState(filters.category || "");
  const [state, setState] = useState(filters.state || "");
  const [city, setCity] = useState(filters.city || "");
  const [sortBy, setSortBy] = useState(filters.sortBy || "createdAt");
  const [sortOrder, setSortOrder] = useState(filters.sortOrder || "desc");
  const [locations, setLocations] = useState<{ states: { value: string }[]; cities: { value: string }[] }>({
    states: [],
    cities: [],
  });

  useEffect(() => {
    listingsApi.locations().then((res) => {
      setLocations({
        states: res.data.states || [],
        cities: res.data.cities || [],
      });
    }).catch(() => {});
  }, []);

  const apply = () => {
    const next: Record<string, string> = {};
    if (search) next.search = search;
    if (category) next.category = category;
    if (state) next.state = state;
    if (city) next.city = city;
    next.sortBy = sortBy;
    next.sortOrder = sortOrder;
    onFiltersChange(next);
  };

  const clear = () => {
    setSearch("");
    setCategory("");
    setState("");
    setCity("");
    setSortBy("createdAt");
    setSortOrder("desc");
    onFiltersChange({});
  };

  return (
    <aside className="w-64 shrink-0 space-y-4 hidden md:block">
      <div className="sticky top-24 space-y-4 rounded-lg border p-4 bg-card">
        <h3 className="font-semibold">Filters</h3>
        <div className="space-y-2">
          <Label>Search</Label>
          <Input
            placeholder="Keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category || "all"} onValueChange={(v) => setCategory(v === "all" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {(Object.keys(CATEGORY_LABELS) as AuctionCategory[]).map((c) => (
                <SelectItem key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>State</Label>
          <Select value={state || "all"} onValueChange={(v) => setState(v === "all" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="All states" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All states</SelectItem>
              {locations.states.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>City</Label>
          <Select value={city || "all"} onValueChange={(v) => setCity(v === "all" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="All cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All cities</SelectItem>
              {locations.cities.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Sort by</Label>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date added</SelectItem>
              <SelectItem value="endDate">End date</SelectItem>
              <SelectItem value="basePrice">Base price</SelectItem>
              <SelectItem value="currentBid">Current bid</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Order</Label>
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Descending</SelectItem>
              <SelectItem value="asc">Ascending</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={apply} className="flex-1">Apply</Button>
          <Button variant="outline" onClick={clear}>Clear</Button>
        </div>
      </div>
    </aside>
  );
}
