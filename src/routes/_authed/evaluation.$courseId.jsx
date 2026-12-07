import { createFileRoute } from "@tanstack/react-router";
import CourseEvaluationForm from "@/components/member/CourseEvaluationForm";

export const Route = createFileRoute("/_authed/evaluation/$courseId")({
  ssr: false,
  head: () => ({ meta: [{ title: "تقييم الدورة" }] }),
  component: EvaluationPage,
});

function EvaluationPage() {
  const { courseId } = Route.useParams();
  return <CourseEvaluationForm courseId={courseId} />;
}