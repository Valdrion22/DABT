'use client';

/**
 * Guardian Consent Forms Management - Client Component
 * Professional interface with form builder and PDF generation
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Plus, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle,
  QrCode,
  Printer,
  Globe
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ConsentForm {
  id: string;
  form_version: string;
  form_title_en: string;
  form_title_ar: string;
  is_active: boolean;
  is_current: boolean;
  created_at: string;
  updated_at: string;
}

export default function ConsentFormsClient() {
  const [forms, setForms] = useState<ConsentForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/student-affairs/consent-forms');
      
      if (!response.ok) {
        throw new Error('Failed to fetch consent forms');
      }

      const data = await response.json();
      setForms(data.forms || []);
    } catch (error) {

      console.error('Error fetching forms:', error);
      toast({
        title: 'Error',
        description: 'Failed to load consent forms',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePDF = async (formId: string) => {
    try {
      toast({
        title: 'Generating PDF...',
        description: 'Please wait while we create your legal document',
      });

      const response = await fetch(`/api/student-affairs/consent-forms/${formId}/generate-pdf`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const data = await response.json();

      // Open PDF in new window for printing
      const printWindow = window.open('_blank');
      if (printWindow) {
        printWindow.document.write(data.html);
        printWindow.document.close();
        
        toast({
          title: 'PDF Generated',
          description: 'Document opened in new window. You can now print it.',
        });
      }
    } catch (error) {

      console.error('Error generating PDF:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate PDF',
        variant: 'destructive',
      });
    }
  };

  const handleSetCurrent = async (formId: string) => {
    try {
      const response = await fetch(`/api/student-affairs/consent-forms/${formId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_current: true }),
      });

      if (!response.ok) {
        throw new Error('Failed to set current form');
      }

      toast({
        title: 'Success',
        description: 'Form set as current',
      });

      fetchForms();
    } catch (error) {

      console.error('Error setting current form:', error);
      toast({
        title: 'Error',
        description: 'Failed to set current form',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (formId: string) => {
    if (!confirm('Are you sure you want to deactivate this form?')) {
      return;
    }

    try {
      const response = await fetch(`/api/student-affairs/consent-forms/${formId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete form');
      }

      toast({
        title: 'Success',
        description: 'Form deactivated successfully',
      });

      fetchForms();
    } catch (error) {

      console.error('Error deleting form:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete form',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading consent forms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Guardian Consent Forms</h1>
            <p className="text-muted-foreground">
              Create and manage UK legal standard consent forms with QR codes
            </p>
          </div>
          <Button 
            onClick={() => setShowCreateModal(true)}
            size="lg"
            className="gap-2"
          >
            <Plus className="h-5 w-5" />
            Create New Form
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Forms
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{forms.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Forms
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {forms.filter(f => f.is_active).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current Form
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {forms.find(f => f.is_current)?.form_version || 'None'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">UK GDPR</div>
          </CardContent>
        </Card>
      </div>

      {/* Forms List */}
      <div className="space-y-4">
        {forms.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Consent Forms Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first guardian consent form to get started
              </p>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Form
              </Button>
            </CardContent>
          </Card>
        ) : (
          forms.map((form) => (
            <Card key={form.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-xl">{form.form_title_en}</CardTitle>
                      {form.is_current && (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Current
                        </Badge>
                      )}
                      {form.is_active ? (
                        <Badge variant="outline" className="gap-1 text-green-600 border-green-600">
                          <CheckCircle className="h-3 w-3" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1 text-red-600 border-red-600">
                          <XCircle className="h-3 w-3" />
                          Inactive
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-base">
                      {form.form_title_ar}
                    </CardDescription>
                    <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                      <span>Version: <strong>{form.form_version}</strong></span>
                      <span>•</span>
                      <span>Created: {new Date(form.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleGeneratePDF(form.id)}
                    className="gap-2"
                  >
                    <Printer className="h-4 w-4" />
                    Generate PDF
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const url = `${window.location.origin}/consent/submit/${form.id}`;
                      navigator.clipboard.writeText(url);
                      toast({
                        title: 'Copied!',
                        description: 'Online form URL copied to clipboard',
                      });
                    }}
                    className="gap-2"
                  >
                    <Globe className="h-4 w-4" />
                    Copy Online Link
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`/consent/submit/${form.id}`, '_blank')}
                    className="gap-2"
                  >
                    <QrCode className="h-4 w-4" />
                    View QR Form
                  </Button>

                  {!form.is_current && form.is_active && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetCurrent(form.id)}
                      className="gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Set as Current
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {/* TODO: Implement edit */}}
                    className="gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(form.id)}
                    className="gap-2 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                    Deactivate
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Form Modal - TODO: Implement full form builder */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Create New Consent Form</CardTitle>
              <CardDescription>
                Form builder coming soon. For now, use the default template.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  The form builder with full customization options is under development.
                  Contact your system administrator to create custom consent forms.
                </p>
                <div className="flex gap-2">
                  <Button onClick={() => setShowCreateModal(false)} variant="outline">
                    Close
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
