import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Loader2,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useCamera } from "../camera/useCamera";
import { useAppContext } from "../context/AppContext";
import { Subject, useSubmitQuestion } from "../hooks/useQueries";

const subjectOptions = [
  { value: Subject.math, label: "Math" },
  { value: Subject.science, label: "Science" },
  { value: Subject.english, label: "English" },
  { value: Subject.history, label: "History" },
];

interface CameraScreenProps {
  uploadUrl?: string;
}

export function CameraScreen({ uploadUrl }: CameraScreenProps) {
  const navigate = useNavigate();
  const { selectedSubject, setSelectedSubject, incrementQuestionCount } =
    useAppContext();
  const [subject, setSubject] = useState<Subject>(selectedSubject);
  const [description, setDescription] = useState("");
  const [capturedImage, setCapturedImage] = useState<string | null>(
    uploadUrl || null,
  );
  const [capturedBytes, setCapturedBytes] =
    useState<Uint8Array<ArrayBuffer> | null>(null);
  const submitQuestion = useSubmitQuestion();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    isActive,
    isSupported,
    error,
    isLoading,
    startCamera,
    capturePhoto,
    videoRef,
    canvasRef,
  } = useCamera({ facingMode: "environment", quality: 0.9 });

  const doStart = useCallback(() => {
    if (!uploadUrl) startCamera();
  }, [uploadUrl, startCamera]);

  useEffect(() => {
    doStart();
  }, [doStart]);

  useEffect(() => {
    if (!uploadUrl) return;
    fetch(uploadUrl)
      .then((r) => r.arrayBuffer())
      .then((buf) =>
        setCapturedBytes(new Uint8Array(buf) as Uint8Array<ArrayBuffer>),
      )
      .catch(() => {});
  }, [uploadUrl]);

  const handleCapture = async () => {
    const file = await capturePhoto();
    if (!file) {
      toast.error("Failed to capture photo");
      return;
    }
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf) as Uint8Array<ArrayBuffer>;
    setCapturedBytes(bytes);
    const url = URL.createObjectURL(file);
    setCapturedImage(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf) as Uint8Array<ArrayBuffer>;
    setCapturedBytes(bytes);
    const url = URL.createObjectURL(file);
    setCapturedImage(url);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedBytes(null);
    if (!uploadUrl) startCamera();
  };

  const handleSubmit = async () => {
    if (!capturedBytes) {
      toast.error("Please capture or upload an image first");
      return;
    }
    try {
      const questionIdStr = await submitQuestion.mutateAsync({
        subject,
        imageBytes: capturedBytes,
        description: description.trim() || null,
      });
      setSelectedSubject(subject);
      incrementQuestionCount();
      navigate({
        to: "/answer/$questionId",
        params: { questionId: questionIdStr },
      });
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit question");
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      <header className="px-5 pt-10 pb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="w-9 h-9 glass rounded-xl flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-display font-bold text-xl">Ask AI</h1>
      </header>

      <div className="flex-1 px-5 flex flex-col gap-4 pb-6">
        {/* Camera/Image Preview */}
        <div
          className="relative rounded-2xl overflow-hidden bg-muted"
          style={{ minHeight: 260, aspectRatio: "4/3" }}
        >
          {capturedImage ? (
            <>
              <img
                src={capturedImage}
                alt="Captured homework"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={handleRetake}
                className="absolute top-3 right-3 glass rounded-xl px-3 py-1.5 text-sm font-medium"
              >
                Retake
              </button>
            </>
          ) : (
            <>
              {isSupported === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <ImageIcon size={40} className="text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Camera not supported
                  </p>
                </div>
              )}
              {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4">
                  <p className="text-sm text-destructive text-center">
                    {error.message}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Upload Instead
                  </Button>
                </div>
              )}
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
                style={{ display: isActive ? "block" : "none" }}
              />
              <canvas ref={canvasRef} className="hidden" />
              {isLoading && !error && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 size={32} className="animate-spin text-primary" />
                </div>
              )}
            </>
          )}
        </div>

        {/* Capture / Upload buttons */}
        {!capturedImage && (
          <div className="flex gap-3">
            <Button
              type="button"
              data-ocid="camera.capture_button"
              onClick={handleCapture}
              disabled={!isActive || isLoading}
              className="flex-1 h-12 gradient-orange border-0 text-primary-foreground font-semibold"
            >
              <Camera size={18} className="mr-2" />
              Capture
            </Button>
            <Button
              type="button"
              data-ocid="camera.upload_button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="h-12 px-4"
            >
              <Upload size={18} />
            </Button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* Subject Selector */}
        <div className="space-y-1.5">
          <label
            htmlFor="subject-select"
            className="text-sm font-medium text-muted-foreground"
          >
            Subject
          </label>
          <Select
            value={subject}
            onValueChange={(v) => setSubject(v as Subject)}
          >
            <SelectTrigger
              id="subject-select"
              data-ocid="camera.subject_select"
              className="h-12"
            >
              <SelectValue placeholder="Select subject" />
            </SelectTrigger>
            <SelectContent>
              {subjectOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label
            htmlFor="description"
            className="text-sm font-medium text-muted-foreground"
          >
            Additional context <span className="text-xs">(optional)</span>
          </label>
          <Textarea
            id="description"
            data-ocid="camera.description_textarea"
            placeholder="e.g. Solve for x, explain the historical significance..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="resize-none h-20"
          />
        </div>

        {/* Submit */}
        <Button
          type="button"
          data-ocid="camera.submit_button"
          onClick={handleSubmit}
          disabled={!capturedBytes || submitQuestion.isPending}
          className="h-14 text-base font-display font-bold gradient-orange border-0 text-primary-foreground shadow-orange"
        >
          {submitQuestion.isPending ? (
            <>
              <Loader2 size={20} className="mr-2 animate-spin" />
              Analyzing with AI...
            </>
          ) : (
            "Ask AI ✨"
          )}
        </Button>
      </div>
    </div>
  );
}
