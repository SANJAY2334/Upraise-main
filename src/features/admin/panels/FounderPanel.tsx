import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  DynamicListField,
  Form,
  FormField,
  FormLabel,
  Input,
  Skeleton,
  Textarea,
  useToast
} from "../../../shared/components";
import { api, type ApiFounder } from "../../../shared/services";

type FounderFormState = Omit<ApiFounder, "id" | "portraitMedia">;

const emptyFounder: FounderFormState = {
  name: "Ravi Ganeshan",
  title: "Founder, Brand Advisor & Strategic Media Architect",
  biography: "",
  leadershipPhilosophy: "",
  industriesServed: [],
  strategicExpertise: [],
  achievements: [],
  clientImpact: "",
  professionalSummary: "",
  timeline: [],
  highlights: []
};

export default function FounderPanel() {
  const toast = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState<FounderFormState>(emptyFounder);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "founder"],
    queryFn: () => api.founder()
  });

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name,
        title: data.title,
        biography: data.biography,
        leadershipPhilosophy: data.leadershipPhilosophy ?? "",
        industriesServed: data.industriesServed ?? [],
        strategicExpertise: data.strategicExpertise ?? [],
        achievements: data.achievements ?? [],
        clientImpact: data.clientImpact ?? "",
        professionalSummary: data.professionalSummary ?? "",
        timeline: data.timeline ?? [],
        highlights: data.highlights ?? []
      });
    }
  }, [data]);

  const saveMut = useMutation({
    mutationFn: (payload: FounderFormState) => api.saveFounder(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "founder"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      toast("success", "Founder profile saved.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Save failed.")
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim() || !form.title.trim() || !form.biography.trim()) {
      toast("error", "Name, title, and biography are required.");
      return;
    }
    saveMut.mutate(form);
  };

  if (isLoading) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <Form onSubmit={handleSubmit} className="grid gap-6">
      <Card className="grid gap-4">
        <h2 className="font-display text-2xl font-semibold text-ink">Profile Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField name="name">
            <FormLabel required>Name</FormLabel>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </FormField>
          <FormField name="title">
            <FormLabel required>Title / Headline</FormLabel>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </FormField>
        </div>
        <FormField name="biography">
          <FormLabel required>Biography</FormLabel>
          <Textarea
            rows={4}
            value={form.biography}
            onChange={(e) => setForm({ ...form, biography: e.target.value })}
            required
          />
        </FormField>
        <FormField name="leadershipPhilosophy">
          <FormLabel>Leadership Philosophy</FormLabel>
          <Textarea
            rows={2}
            value={form.leadershipPhilosophy}
            onChange={(e) => setForm({ ...form, leadershipPhilosophy: e.target.value })}
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField name="professionalSummary">
            <FormLabel>Professional Summary</FormLabel>
            <Textarea
              rows={2}
              value={form.professionalSummary}
              onChange={(e) => setForm({ ...form, professionalSummary: e.target.value })}
            />
          </FormField>
          <FormField name="clientImpact">
            <FormLabel>Client Impact</FormLabel>
            <Textarea
              rows={2}
              value={form.clientImpact}
              onChange={(e) => setForm({ ...form, clientImpact: e.target.value })}
            />
          </FormField>
        </div>
      </Card>

      <Card className="grid gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">Highlights</h2>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => setForm({ ...form, highlights: [...form.highlights, { value: "", label: "" }] })}
          >
            <Plus size={15} /> Add Highlight
          </Button>
        </div>
        {form.highlights.map((h, i) => (
          <div key={i} className="grid items-center gap-3 sm:grid-cols-[140px_1fr_auto]">
            <Input
              placeholder="e.g. 180+"
              value={h.value}
              onChange={(e) => {
                const next = [...form.highlights];
                next[i] = { ...h, value: e.target.value };
                setForm({ ...form, highlights: next });
              }}
            />
            <Input
              placeholder="e.g. Campaigns delivered"
              value={h.label}
              onChange={(e) => {
                const next = [...form.highlights];
                next[i] = { ...h, label: e.target.value };
                setForm({ ...form, highlights: next });
              }}
            />
            <Button
              type="button"
              variant="outline"
              aria-label="Remove highlight"
              onClick={() => setForm({ ...form, highlights: form.highlights.filter((_, idx) => idx !== i) })}
            >
              <Trash2 size={15} />
            </Button>
          </div>
        ))}
      </Card>

      <Card className="grid gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">Career Timeline</h2>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => setForm({ ...form, timeline: [...form.timeline, { year: "", title: "", detail: "" }] })}
          >
            <Plus size={15} /> Add Milestone
          </Button>
        </div>
        {form.timeline.map((t, i) => (
          <div key={i} className="grid gap-3 rounded-sm border border-border bg-input-bg p-4">
            <div className="grid items-center gap-3 sm:grid-cols-[120px_1fr_auto]">
              <Input
                placeholder="Year"
                value={t.year}
                onChange={(e) => {
                  const next = [...form.timeline];
                  next[i] = { ...t, year: e.target.value };
                  setForm({ ...form, timeline: next });
                }}
              />
              <Input
                placeholder="Milestone title"
                value={t.title}
                onChange={(e) => {
                  const next = [...form.timeline];
                  next[i] = { ...t, title: e.target.value };
                  setForm({ ...form, timeline: next });
                }}
              />
              <Button
                type="button"
                variant="outline"
                aria-label="Remove milestone"
                onClick={() => setForm({ ...form, timeline: form.timeline.filter((_, idx) => idx !== i) })}
              >
                <Trash2 size={15} />
              </Button>
            </div>
            <Textarea
              rows={2}
              placeholder="Details"
              value={t.detail}
              onChange={(e) => {
                const next = [...form.timeline];
                next[i] = { ...t, detail: e.target.value };
                setForm({ ...form, timeline: next });
              }}
            />
          </div>
        ))}
      </Card>

      <Card className="grid gap-4">
        <DynamicListField
          label="Industries Served"
          values={form.industriesServed}
          onChange={(industriesServed) => setForm({ ...form, industriesServed })}
        />
        <DynamicListField
          label="Strategic Expertise"
          values={form.strategicExpertise}
          onChange={(strategicExpertise) => setForm({ ...form, strategicExpertise })}
        />
        <DynamicListField
          label="Achievements"
          values={form.achievements}
          onChange={(achievements) => setForm({ ...form, achievements })}
        />
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={saveMut.isPending} className="px-8 py-3">
          Save Founder Profile
        </Button>
      </div>
    </Form>
  );
}
