"use client"; // Suggests the URL slug while the title is typed.

import { useId, useState } from "react";
import { createCourse, updateCourse } from "@/app/dashboard/owner/courses/actions";
import { ActionForm, SubmitButton, useFormState } from "@/components/dashboard/courses/action-form";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { AdminCourse } from "@/lib/courses/admin";
import { categories } from "@/lib/data/courses";

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
}

function Fields({ course }: { course?: AdminCourse }) {
  const { state, pending } = useFormState();
  const errors = state.fieldErrors ?? {};
  // Unique per form: hidden pages stay in the document after navigating.
  const uid = useId();
  const [title, setTitle] = useState(course?.title ?? "");
  const [slug, setSlug] = useState(course?.slug ?? "");
  // An existing course keeps its address unless the Owner edits it.
  const [slugEdited, setSlugEdited] = useState(Boolean(course));

  return (
    <>
      <Field label="Title" htmlFor={`${uid}-title`} error={errors.title}>
        <Input
          id={`${uid}-title`}
          name="title"
          maxLength={150}
          value={title}
          invalid={!!errors.title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (!slugEdited) setSlug(slugify(event.target.value));
          }}
        />
      </Field>
      <Field
        label="URL slug"
        htmlFor={`${uid}-slug`}
        hint={`Address: /courses/${slug || "…"}. Changing it breaks links already shared.`}
        error={errors.slug}
      >
        <Input
          id={`${uid}-slug`}
          name="slug"
          maxLength={80}
          value={slug}
          invalid={!!errors.slug}
          onChange={(event) => {
            setSlug(event.target.value);
            setSlugEdited(true);
          }}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Category" htmlFor={`${uid}-category`} error={errors.category}>
          <Select id={`${uid}-category`} name="category" defaultValue={course?.category ?? ""} invalid={!!errors.category}>
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Level" htmlFor={`${uid}-level`} error={errors.level}>
          <Input id={`${uid}-level`} name="level" maxLength={80} defaultValue={course?.level ?? ""} placeholder="HSC students" invalid={!!errors.level} />
        </Field>
        <Field label="Duration" htmlFor={`${uid}-duration`} error={errors.duration}>
          <Input id={`${uid}-duration`} name="duration" maxLength={60} defaultValue={course?.duration ?? ""} placeholder="12 weeks" invalid={!!errors.duration} />
        </Field>
        <Field label="Fee (BDT)" htmlFor={`${uid}-price`} hint="0 = free. Blank = not announced." error={errors.price}>
          <Input id={`${uid}-price`} name="price" inputMode="decimal" defaultValue={course?.price ?? ""} invalid={!!errors.price} />
        </Field>
      </div>

      <Field label="Short summary" htmlFor={`${uid}-summary`} hint="Shown on course cards." error={errors.summary}>
        <Textarea id={`${uid}-summary`} name="summary" maxLength={300} defaultValue={course?.summary ?? ""} invalid={!!errors.summary} />
      </Field>
      <Field label="Full description" htmlFor={`${uid}-description`} error={errors.description}>
        <Textarea id={`${uid}-description`} name="description" maxLength={5000} className="min-h-40" defaultValue={course?.description ?? ""} invalid={!!errors.description} />
      </Field>
      <Field label="Highlights" htmlFor={`${uid}-highlights`} hint="One per line, up to 12." error={errors.highlights}>
        <Textarea id={`${uid}-highlights`} name="highlights" defaultValue={course?.highlights.join("\n") ?? ""} invalid={!!errors.highlights} />
      </Field>
      <label className="flex min-h-11 items-center gap-3 font-medium">
        <input type="checkbox" name="featured" defaultChecked={course?.featured} className="size-5 accent-navy-900" />
        Featured on the homepage
      </label>

      {course ? <input type="hidden" name="courseId" value={course.id} /> : null}
      <div className="flex flex-wrap gap-3">
        <SubmitButton name="intent" value="save">
          {pending ? "Saving…" : !course || course.status === "draft" ? "Save as draft" : "Save changes"}
        </SubmitButton>
        {!course || course.status === "draft" ? (
          <SubmitButton name="intent" value="publish" variant="accent">
            {course ? "Save and publish" : "Publish"}
          </SubmitButton>
        ) : null}
      </div>
    </>
  );
}

export function CourseForm({ course }: { course?: AdminCourse }) {
  return (
    <ActionForm action={course ? updateCourse : createCourse} className="space-y-5">
      <Fields course={course} />
    </ActionForm>
  );
}
