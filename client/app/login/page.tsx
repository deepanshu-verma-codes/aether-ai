import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="w-full min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      <AuthForm mode="login" />
    </div>
  );
}
