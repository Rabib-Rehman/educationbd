"use client"; // Error screens must be Client Components.

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Keeps the Owner menu on screen when a course page fails to load. */
export default function CoursesError({ retry }: { retry: () => void }) {
  return (
    <Card role="alert" className="space-y-4">
      <p>Courses could not be loaded. Please try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </Card>
  );
}
