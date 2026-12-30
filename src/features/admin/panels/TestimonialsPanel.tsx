import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit2, Plus, Quote, Trash2 } from "lucide-react";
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
import { api, type ApiTestimonial } from "../../../shared/services";

const emptyTestimonial: Omit<ApiTestimonial, "id"> = {
  quote: "",
  name: "",
  title: "",
  company: "",
  rating: 5,
  isPublished: false
};

export default function TestimonialsPanel() {
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [form, setForm] = useState<Omit<ApiTestimonial, "id"> | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "testimonials", page, search],
    queryFn: () => api.testimonials({ page, search: search || undefined })
  });

  const saveMut = useMutation({
    mutationFn: (d: Omit<ApiTestimonial, "id">) =>
      editId ? api.updateTestimonial(editId, d) : api.createTestimonial(d),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "testimonials"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      setForm(null);
      setEditId(null);
      toast("success", editId ? "Testimonial updated." : "Testimonial created.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Save failed.")
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.deleteTestimonial(id),
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ["admin", "testimonials"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      toast("success", "Testimonial deleted.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Delete failed.")
  });

  const openEdit = (t: ApiTestimonial) => {
    setEditId(t.id);
    setForm({
      quote: t.quote,
      name: t.name,
      title: t.title ?? "",
      company: t.company ?? "",
      rating: t.rating ?? 5,
      isPublished: t.isPublished
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form || !form.quote.trim() || !form.name.trim()) {
      toast("error", "Quote and author name are required.");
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
            setForm({ ...emptyTestimonial });
          }}
        >
          <Plus size={16} /> New Testimonial
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState icon={Quote} title="Could not load testimonials" message="Check your connection and try again.">
          <Button onClick={() => void refetch()}>Retry</Button>
        </EmptyState>
      ) : !data?.data?.length ? (
        <EmptyState
          icon={Quote}
          title="No testimonials yet"
          message="Add client quotes displayed on the public /work page."
        />
      ) : (
        <div className="grid gap-3">
          {data.data.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-surface p-4"
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink">{t.name}</p>
                  <Badge variant={t.isPublished ? "green" : "gray"}>{t.isPublished ? "Published" : "Draft"}</Badge>
                  <Badge variant="gold">{t.rating}/5</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {[t.title, t.company].filter(Boolean).join(" · ") || "Client"}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-muted">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" type="button" onClick={() => openEdit(t)} aria-label="Edit testimonial">
                  <Edit2 size={15} />
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setDeleteId(t.id)}
                  aria-label="Delete testimonial"
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          ))}
          <Pagination page={page} total={data.total} limit={data.limit} onPage={setPage} />
        </div>
      )}

      <Dialog
        open={form !== null}
        onClose={() => setForm(null)}
        title={editId ? "Edit Testimonial" : "New Testimonial"}
      >
        {form && (
          <Form onSubmit={handleSubmit} className="grid gap-4">
            <FormField name="quote">
              <FormLabel required>Quote</FormLabel>
              <Textarea
                rows={3}
                value={form.quote}
                onChange={(e) => setForm({ ...form, quote: e.target.value })}
                required
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="name">
                <FormLabel required>Name</FormLabel>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </FormField>
              <FormField name="rating">
                <FormLabel required>Rating (1–5)</FormLabel>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: Number(e.target.value) || 5 })}
                  required
                />
              </FormField>
              <FormField name="title">
                <FormLabel>Title / Role</FormLabel>
                <Input value={form.title ?? ""} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </FormField>
              <FormField name="company">
                <FormLabel>Company</FormLabel>
                <Input value={form.company ?? ""} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              </FormField>
            </div>
            <Checkbox
              checked={form.isPublished}
              label="Published"
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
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
        title="Delete Testimonial?"
        description="This will permanently remove this testimonial from the database."
        loading={deleteMut.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
      />
    </div>
  );
}
