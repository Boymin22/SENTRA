"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { PsppSection } from "../hooks/use-pspp-schema";

export function PsppForm({
  sections,
  data,
  disabled,
  onChange,
}: {
  sections: PsppSection[];
  data: Record<string, string>;
  disabled: boolean;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle>{section.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {section.fields.map((field) => (
                <Field
                  key={field.key}
                  label={field.label}
                  htmlFor={`pspp_${field.key}`}
                  className={field.long ? "sm:col-span-2" : undefined}
                >
                  {field.long ? (
                    <Textarea
                      id={`pspp_${field.key}`}
                      rows={3}
                      value={data[field.key] ?? ""}
                      placeholder={field.placeholder}
                      disabled={disabled}
                      onChange={(event) => onChange(field.key, event.target.value)}
                    />
                  ) : (
                    <Input
                      id={`pspp_${field.key}`}
                      value={data[field.key] ?? ""}
                      placeholder={field.placeholder}
                      disabled={disabled}
                      onChange={(event) => onChange(field.key, event.target.value)}
                    />
                  )}
                </Field>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
