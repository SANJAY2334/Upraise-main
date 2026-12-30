import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Edit2, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  Dialog,
  DynamicListField,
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
import { api, type ApiCaseStudy } from "../../../shared/services";

const emptyCaseStudy: Omit<ApiCaseStudy, "id"> = {
  title: "",
  slug: "",
  category: "",
  clientName: "",
  challenge: "",
  strategy: "",
  execution: "",
  results: [],
  metrics: {},
  isFeatured: false,
  isPublished: false
};

export default function CaseStudiesPanel() {
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [form, setForm] = useState<Omit<ApiCaseStudy, "id"> | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "case-studies", page, search],
    queryFn: () => api.caseStudies({ page, search: search || undefined })
  });

  const saveMut = useMutation({
    mutationFn: (d: Omit<ApiCaseStudy, "id">) => (editId ? api.updateCaseStudy(editId, d) : api.createCaseStudy(d)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "case-studies"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      setForm(null);
      setEditId(null);
      toast("success", editId ? "Case study updated." : "Case study created.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Save failed.")
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.deleteCaseStudy(id),
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ["admin", "case-studies"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      toast("success", "Case study deleted.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Delete failed.")
  });

  const openEdit = (cs: ApiCaseStudy) => {
    setEditId(cs.id);
    setForm({
      title: cs.title,
      slug: cs.slug,
      category: cs.category,
      clientName: cs.clientName,
      challenge: cs.challenge,
      strategy: cs.strategy,
      execution: cs.execution,
      results: cs.results || [],
      metrics: cs.metrics || {},
      isFeatured: cs.isFeatured,
      isPublished: cs.isPublished
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form) return;
    if (!form.title.trim() || !form.slug.trim() || !form.clientName.trim()) {
      toast("error", "Title, slug, and client name are required.");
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
            setForm({ ...emptyCaseStudy });
          }}
        >
          <Plus size={16} /> New Case Study
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState icon={BookOpen} title="Could not load case studies" message="Check your connection and try again.">
          <Button onClick={() => void refetch()}>Retry</Button>
        </EmptyState>
      ) : !data?.data?.length ? (
        <EmptyState
          icon={BookOpen}
          title="No case studies yet"
          message="Add case studies to power the public /work page."
        />
      ) : (
        <div className="grid gap-3">
          {data.data.map((cs) => (
            <div
              key={cs.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-surface p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink">{cs.title}</p>
                  <Badge variant={cs.isPublished ? "green" : "gray"}>{cs.isPublished ? "Published" : "Draft"}</Badge>
                  {cs.isFeatured && <Badge variant="gold">Featured</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {cs.clientName} · {cs.category}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" type="button" onClick={() => openEdit(cs)} aria-label="Edit case study">
                  <Edit2 size={15} />
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setDeleteId(cs.id)}
                  aria-label="Delete case study"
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
        onClose={() => {
          setForm(null);
          setEditId(null);
        }}
        title={editId ? "Edit Case Study" : "New Case Study"}
      >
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
              <FormField name="clientName">
                <FormLabel required>Client Name</FormLabel>
                <Input
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  required
                />
              </FormField>
              <FormField name="category">
                <FormLabel required>Category</FormLabel>
                <Input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
              </FormField>
            </div>
            <FormField name="challenge">
              <FormLabel required>Challenge</FormLabel>
              <Textarea
                rows={2}
                value={form.challenge}
                onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                required
              />
            </FormField>
            <FormField name="strategy">
              <FormLabel required>Strategy</FormLabel>
              <Textarea
                rows={2}
                value={form.strategy}
                onChange={(e) => setForm({ ...form, strategy: e.target.value })}
                required
              />
            </FormField>
            <FormField name="execution">
              <FormLabel required>Execution</FormLabel>
              <Textarea
                rows={2}
                value={form.execution}
                onChange={(e) => setForm({ ...form, execution: e.target.value })}
                required
              />
            </FormField>
            <DynamicListField
              label="Results"
              values={form.results}
              onChange={(results) => setForm({ ...form, results })}
            />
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
        title="Delete Case Study?"
        description="This will permanently remove the case study from the database."
        loading={deleteMut.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
      />
    </div>
  );
}
