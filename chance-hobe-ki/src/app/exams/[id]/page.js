import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import ExamRunner from "@/components/ExamRunner";
import { exams } from "@/data/exams";
import "@/styles/exams.css";

export const generateStaticParams = () => exams.map((e) => ({ id: e.id }));

export default function ExamPage({ params }) {
  if (params.id !== "jnu-a-1") notFound();
  return (
    <>
      <Navbar showBreaking={false} />
      <main className="page exams-page exam-run">
        <ExamRunner />
      </main>
    </>
  );
}
