"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { categoriesApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

interface Category {
  value: string;
  label: string;
}

export function CategoryGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoriesApi.list().then((res) => {
      setCategories(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid grid-cols-2 md:grid-cols-4 gap-2 h-24" />;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {categories.map((cat) => (
        <Link key={cat.value} href={`/categories/${cat.value}`}>
          <Card className="h-full hover:border-primary hover:shadow transition-all">
            <CardContent className="p-4 text-center">
              <p className="text-sm font-medium line-clamp-2">{cat.label}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
