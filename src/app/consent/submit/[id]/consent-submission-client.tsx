'use client';

/**
 * Guardian Consent Submission - Client Component
 * Professional online form with digital signature
 */

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  CheckCircle, 
  AlertCircle, 
  FileText, 
  Shield,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import SignatureCanvas from 'react-signature-canvas';

interface ConsentSubmissionClientProps {
  formId: string;
}

export default function ConsentSubmissionClient({ formId }: ConsentSubmissionClientProps) {
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionRef, setSubmissionRef] = useState('');
  const { toast } = useToast();
  const signatureRef = useRef<any>(null);

  const [formData, setFormData] = useState({
    student_id: '',
    guardian_full_name_ar: '', // الاسم بالعربية (مطلوب)
    guardian_full_name_en: '', // الاسم بالإنجليزية (اختياري)
    guardian_relationship: 'father',
    guardian_email: '',
    guardian_phone: '',
    guardian_national_id: '', // الرقم المدني العماني
    guardian_civil_id: '', // البطاقة المدنية
    consent_given: true,
    consent_language: 'ar', // اللغة الافتراضية: العربية
    consent_data_processing: false,
    consent_photo_video: false,
    consent_medical_info: false,
    consent_third_party_sharing: false,
    consent_marketing: false,
    consent_emergency_contact: true, // الموافقة على الاتصال في الطوارئ (افتراضي: نعم)
  });

  useEffect(() => {
    fetchForm();
  }, [formId]);

  const fetchForm = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/student-affairs/consent-forms/${formId}`);
      
      if (!response.ok) {
        throw new Error('Form not found');
      }

      const data = await response.json();
      setForm(data.form);
    } catch (error) {
      console.error('Error fetching form:', error);
      toast({
        title: 'Error',
        description: 'Failed to load consent form',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate signature
    if (signatureRef.current?.isEmpty()) {
      toast({
        title: 'Signature Required',
        description: 'Please provide your signature before submitting',
        variant: 'destructive',
      });
      return;
    }

    // Validate at least one consent checkbox
    const hasConsent = formData.consent_data_processing ||
                      formData.consent_photo_video ||
                      formData.consent_medical_info ||
                      formData.consent_third_party_sharing ||
                      formData.consent_marketing;

    if (!hasConsent) {
      toast({
        title: 'Consent Required',
        description: 'Please select at least one consent option',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSubmitting(true);

      // Get signature as base64
      const signatureData = signatureRef.current?.toDataURL();

      const response = await fetch('/api/consent/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          consent_form_id: formId,
          school_id: form.school_id,
          consent_method: 'online',
          signature_data: signatureData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to submit consent');
      }

      const data = await response.json();
      setSubmissionRef(data.consent.submission_reference);
      setSubmitted(true);

      toast({
        title: 'Success!',
        description: 'Your consent has been submitted successfully',
      });
    } catch (error: any) {
      console.error('Error submitting consent:', error);
      toast({
        title: 'Submission Failed',
        description: error.message || 'Failed to submit consent',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading consent form...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Form Not Found</h3>
            <p className="text-muted-foreground">
              The consent form you're looking for doesn't exist or has been deactivated.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <Card className="max-w-2xl w-full">
          <CardContent className="py-12 text-center">
            <div className="mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold mb-2">Consent Submitted Successfully!</h2>
              <p className="text-muted-foreground text-lg">
                Thank you for completing the guardian consent form
              </p>
            </div>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
              <p className="text-sm text-muted-foreground mb-2">Your Submission Reference:</p>
              <p className="text-2xl font-mono font-bold text-blue-600">{submissionRef}</p>
              <p className="text-sm text-muted-foreground mt-2">
                Please save this reference number for your records
              </p>
            </div>

            <div className="space-y-3 text-left bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-center mb-4">What Happens Next?</h3>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-sm font-bold">1</span>
                </div>
                <p className="text-sm">Your consent has been securely recorded in our system</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-sm font-bold">2</span>
                </div>
                <p className="text-sm">You will receive a confirmation email (if provided)</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-sm font-bold">3</span>
                </div>
                <p className="text-sm">You can withdraw consent at any time by contacting the school</p>
              </div>
            </div>

            <Button
              onClick={() => window.print()}
              variant="outline"
              className="mt-6"
            >
              Print Confirmation
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <Card className="mb-6 border-t-4 border-t-blue-600">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="h-10 w-10 text-blue-600" />
              <FileText className="h-10 w-10 text-blue-600" />
            </div>
            <CardTitle className="text-3xl mb-2">{form.form_title_en}</CardTitle>
            <CardDescription className="text-lg">{form.form_title_ar}</CardDescription>
            <div className="mt-4 inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
              UK GDPR Compliant • Version {form.form_version}
            </div>
          </CardHeader>
        </Card>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>1. Purpose of Data Processing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
                <p className="text-sm"><strong>English:</strong> {form.purpose_en}</p>
                <p className="text-sm mt-2"><strong>Arabic:</strong> {form.purpose_ar}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>2. Guardian Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="student_id">Student ID *</Label>
                  <Input
                    id="student_id"
                    required
                    value={formData.student_id}
                    onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                    placeholder="Enter student ID"
                  />
                </div>

                <div>
                  <Label htmlFor="guardian_full_name">Guardian Full Name *</Label>
                  <Input
                    id="guardian_full_name"
                    required
                    value={formData.guardian_full_name}
                    onChange={(e) => setFormData({ ...formData, guardian_full_name: e.target.value })}
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <Label htmlFor="guardian_relationship">Relationship to Student *</Label>
                  <select
                    id="guardian_relationship"
                    required
                    value={formData.guardian_relationship}
                    onChange={(e) => setFormData({ ...formData, guardian_relationship: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="father">Father</option>
                    <option value="mother">Mother</option>
                    <option value="legal_guardian">Legal Guardian</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="guardian_phone">Phone Number *</Label>
                  <Input
                    id="guardian_phone"
                    type="tel"
                    required
                    value={formData.guardian_phone}
                    onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                    placeholder="+968 XXXX XXXX"
                  />
                </div>

                <div>
                  <Label htmlFor="guardian_email">Email Address (Optional)</Label>
                  <Input
                    id="guardian_email"
                    type="email"
                    value={formData.guardian_email}
                    onChange={(e) => setFormData({ ...formData, guardian_email: e.target.value })}
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <Label htmlFor="guardian_national_id">National ID (Optional)</Label>
                  <Input
                    id="guardian_national_id"
                    value={formData.guardian_national_id}
                    onChange={(e) => setFormData({ ...formData, guardian_national_id: e.target.value })}
                    placeholder="National ID number"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>3. Consent Declaration</CardTitle>
              <CardDescription>
                Please select the types of data processing you consent to
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                  <Checkbox
                    id="consent_data_processing"
                    checked={formData.consent_data_processing}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, consent_data_processing: checked as boolean })
                    }
                  />
                  <div className="flex-1">
                    <Label htmlFor="consent_data_processing" className="font-semibold cursor-pointer">
                      General Data Processing
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      I consent to the processing of my child's personal data for educational purposes
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                  <Checkbox
                    id="consent_photo_video"
                    checked={formData.consent_photo_video}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, consent_photo_video: checked as boolean })
                    }
                  />
                  <div className="flex-1">
                    <Label htmlFor="consent_photo_video" className="font-semibold cursor-pointer">
                      Photographs and Videos
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      I consent to my child being photographed or recorded for school activities
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                  <Checkbox
                    id="consent_medical_info"
                    checked={formData.consent_medical_info}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, consent_medical_info: checked as boolean })
                    }
                  />
                  <div className="flex-1">
                    <Label htmlFor="consent_medical_info" className="font-semibold cursor-pointer">
                      Medical Information
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      I consent to the processing of my child's medical information for health and safety
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                  <Checkbox
                    id="consent_third_party_sharing"
                    checked={formData.consent_third_party_sharing}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, consent_third_party_sharing: checked as boolean })
                    }
                  />
                  <div className="flex-1">
                    <Label htmlFor="consent_third_party_sharing" className="font-semibold cursor-pointer">
                      Third-Party Sharing
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      I consent to sharing necessary information with educational authorities
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                  <Checkbox
                    id="consent_marketing"
                    checked={formData.consent_marketing}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, consent_marketing: checked as boolean })
                    }
                  />
                  <div className="flex-1">
                    <Label htmlFor="consent_marketing" className="font-semibold cursor-pointer">
                      Marketing Communications
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      I consent to receiving newsletters and event invitations from the school
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>4. Digital Signature *</CardTitle>
              <CardDescription>
                Please sign in the box below using your mouse or touchscreen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden bg-white">
                <SignatureCanvas
                  ref={signatureRef}
                  canvasProps={{
                    className: 'w-full h-48',
                  }}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => signatureRef.current?.clear()}
                className="mt-2"
              >
                Clear Signature
              </Button>
            </CardContent>
          </Card>

          <Card className="mb-6 border-l-4 border-l-yellow-500 bg-yellow-50">
            <CardContent className="py-4">
              <p className="text-sm">
                <strong>⚠️ Important:</strong> By submitting this form, I confirm that I have read, understood, 
                and agree to the terms outlined. I understand that I can withdraw my consent at any time by 
                contacting the school's data controller.
              </p>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Submit Consent
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Footer */}
        <Card className="mt-6 bg-gray-50">
          <CardContent className="py-4 text-center text-sm text-muted-foreground">
            <p>
              <strong>Data Controller:</strong> {form.data_controller_name_en}<br />
              <strong>Contact:</strong> {form.data_controller_email} | {form.data_controller_phone}
            </p>
            <p className="mt-2">
              This form complies with UK GDPR and Data Protection Act 2018
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
