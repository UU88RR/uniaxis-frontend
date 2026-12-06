"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";

function StudentContent() {
  const { id } = useParams();
  return <h1 className="text-2xl font-bold">ملف الطالب رقم: {id}</h1>;
}

export default function StudentDetailsPage() {
  return (
    <Suspense fallback={<p>جاري التحميل...</p>}>
      <StudentContent />
    </Suspense>
  );
}
