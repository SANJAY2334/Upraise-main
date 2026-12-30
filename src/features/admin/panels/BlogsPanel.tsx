import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit2, FileText, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Form,
  FormField,
  FormLabel,
  Input,
  Pagination,
  SearchBar,
  Skeleton,
  Textarea,
  useToast
} from "../../../shared/components";
import { api, type ApiBlog } from "../../../shared/services";

type BlogFormState = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  readTime: string;
  authorName: string;
  categoryName: string;
  isFeatured: boolean;
  isPublished: boolean;
};

const emptyBlog: BlogFormState = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  readTime: "5 min read",
  authorName: "Ravi Ganeshan",
  categoryName: "Insights",
  isFeatured: false,
  isPublished: false
};

export default function BlogsPanel() {
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [form, setForm] = useState<BlogFormState | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "blogs", page, search],
    queryFn: () => api.blogs({ page, search: search || undefined })
  });

  const saveMut = useMutation({
    mutationFn: (d: BlogFormState) => (editId ? api.updateBlog(editId, d) : api.createBlog(d)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "blogs"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      setForm(null);
      setEditId(null);
      toast("success", editId ? "Insight updated." : "Insight created.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Save failed.")
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.deleteBlog(id),
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ["admin", "blogs"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      toast("success", "Insight deleted.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Delete failed.")
  });

  const openEdit = (b: ApiBlog) => {
    setEditId(b.id);
    setForm({
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt,
      content: b.content,
      readTime: b.readTime,
      authorName: b.authorName,
      categoryName: b.category?.name ?? "Insights",
      isFeatured: b.isFeatured,
      isPublished: b.isPublished
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form || !form.title.trim() || !form.slug.trim() || !form.excerpt.trim() || !form.content.trim()) {
      toast("error", "Title, slug, excerpt, and content are required.");
      return;
    }
    saveMut.mutate(form);
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSearch={(v) => {
            setSearch(v);
            setPage(1);
          }}
        />
        <Button
          type="button"
          className="gap-2"
          onClick={() => {
            setEditId(null);
            setForm({ ...emptyBlog });
          }}
        >
          <Plus size={16} /> New Insight
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState icon={FileText} title="Could not load insights" message="Check your connection and try again.">
          <Button onClick={() => void refetch()}>Retry</Button>
        </EmptyState>
      ) : !data?.data?.length ? (
        <EmptyState
          icon={FileText}
          title="No insights yet"
          message="Publish articles that appear on the public /insights page."
        />
      ) : (
        <div className="grid gap-3">
          {data.data.map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-surface p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink">{b.title}</p>
                  <Badge variant={b.isPublished ? "green" : "gray"}>{b.isPublished ? "Published" : "Draft"}</Badge>
                  {b.isFeatured && <Badge variant="gold">Featured</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {b.category?.name ?? "Insights"} · {b.authorName} · {b.readTime}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" type="button" onClick={() => openEdit(b)} aria-label="Edit insight">
                  <Edit2 size={15} />
                </Button>
                <Button variant="outline" type="button" onClick={() => setDeleteId(b.id)} aria-label="Delete insight">
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          ))}
          <Pagination page={page} total={data.total} limit={data.limit} onPage={setPage} />
        </div>
      )}

      <Dialog open={form !== null} onClose={() => setForm(null)} title={editId ? "Edit Insight" : "New Insight"}>
        {form && (
          <Form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="title">
                <FormLabel required>Title</FormLabel>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </FormField>
              <FormField name="slug">
                <FormLabel required>Slug</FormLabel>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
              </FormField>
              <FormField name="categoryName">
                <FormLabel required>Category</FormLabel>
                <Input
                  value={form.categoryName}
                  onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                  required
                />
              </FormField>
              <FormField name="readTime">
                <FormLabel required>Read Time</FormLabel>
                <Input
                  value={form.readTime}
                  onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                  required
                />
              </FormField>
            </div>
            <FormField name="authorName">
              <FormLabel required>Author</FormLabel>
              <Input
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                required
              />
            </FormField>
            <FormField name="excerpt">
              <FormLabel required>Excerpt</FormLabel>
              <Textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                required
              />
            </FormField>
            <FormField name="content">
              <FormLabel required>Content</FormLabel>
              <Textarea
                rows={5}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                required
              />
            </FormField>
            <div className="flex flex-wrap gap-6">
              <Checkbox
                checked={form.isPublished}
                label="Published"
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              <Checkbox
                checked={form.isFeatured}
                label="Featured"
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" type="button" onClick={() => setForm(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saveMut.isPending}>
                Save
              </Button>
            </div>
          </Form>
        )}
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Insight?"
        description="This will permanently remove this article from the database."
        loading={deleteMut.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
      />
    </div>
  );
}
