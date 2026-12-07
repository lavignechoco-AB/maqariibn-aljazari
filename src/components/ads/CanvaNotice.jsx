export default function CanvaNotice() {
  return (
    <div className="rounded-2xl border border-chart-4/30 bg-chart-4/5 p-4 text-xs leading-relaxed text-foreground/80">
      <p className="font-heading text-sm font-bold text-foreground">تكامل Canva</p>
      <p className="mt-1">
        الربط التلقائي المباشر مع Canva يحتاج من جهة المعهد: تطبيق Canva Connect (Client ID وSecret وربط OAuth)، واشتراك Canva Enterprise
        لاستخدام قوالب العلامة (Brand Templates) مع واجهة التعبئة التلقائية Autofill. لم تُضَف هذه المفاتيح بعد، لذلك يعمل النظام حاليًا
        بالمسار المعتمد التالي دون أي تصميم وهمي.
      </p>
      <ol className="mt-2 list-decimal space-y-1 pr-4">
        <li>افتحي قالب الإعلان من مكتبة القوالب (زر «فتح القالب في Canva») وأنشئي نسخة جديدة.</li>
        <li>عدّلي بيانات الدورة على التصميم ثم صدّري الصورة النهائية.</li>
        <li>ارفعي الصورة هنا وضعي رابط التصميم للرجوع إليه وتعديله لاحقًا.</li>
      </ol>
      <p className="mt-2">
        عند توفير مفاتيح Canva، تُربط بيانات النموذج بحقول القالب تلقائيًا وتُعاد النسخة الجديدة إلى المنصة للمعاينة والاعتماد.
      </p>
    </div>
  );
}