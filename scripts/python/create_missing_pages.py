#!/usr/bin/env python3
"""
Create Missing Pages and Components

This script automatically creates the missing pages and components
identified by detect_missing_pages.py

Usage:
    python scripts/python/create_missing_pages.py [--pages] [--components] [--api]
"""

import os
import json
from pathlib import Path
import argparse

class PageCreator:
    def __init__(self, project_root: str = "."):
        self.project_root = Path(project_root)
        self.report_file = self.project_root / "missing_pages_report.json"
        
    def load_report(self):
        """Load the missing pages report"""
        if not self.report_file.exists():
            print(f"❌ Report file not found: {self.report_file}")
            print("Run detect_missing_pages.py first!")
            return None
        
        with open(self.report_file, 'r', encoding='utf-8') as f:
            return json.load(f)
    
    def create_dashboard_page(self, route: str, component_name: str):
        """Create a dashboard page with bilingual support"""
        
        # Extract page name from route
        page_name = route.split('/')[-1]
        page_title = page_name.replace('-', ' ').title()
        
        # Create directory
        route_parts = route.strip('/').split('/')
        page_dir = self.project_root / 'src' / 'app' / Path(*route_parts)
        page_dir.mkdir(parents=True, exist_ok=True)
        
        # Create page.tsx
        page_file = page_dir / 'page.tsx'
        page_content = f"""import {{ Metadata }} from 'next';
import {{ {component_name}Client }} from './{page_name}-client';

export const metadata: Metadata = {{
  title: '{page_title} | {page_title}',
  description: '{page_title} management',
}};

export default function {component_name}() {{
  return <{component_name}Client />;
}}
"""
        
        with open(page_file, 'w', encoding='utf-8') as f:
            f.write(page_content)
        
        print(f"✅ Created: {page_file}")
        
        # Create client component
        client_file = page_dir / f'{page_name}-client.tsx'
        client_content = f"""'use client';

import {{ useState }} from 'react';
import {{ Card, CardContent, CardDescription, CardHeader, CardTitle }} from '@/components/ui/card';
import {{ Tabs, TabsContent, TabsList, TabsTrigger }} from '@/components/ui/tabs';
import {{ useTranslation }} from '@/lib/i18n/useTranslation';

export function {component_name}Client() {{
  const {{ t, isRTL }} = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="container mx-auto p-6 space-y-6" dir={{isRTL ? 'rtl' : 'ltr'}}>
      {{/* Header */}}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {{isRTL ? '{page_title}' : '{page_title}'}}
          </h1>
          <p className="text-muted-foreground">
            {{isRTL 
              ? 'إدارة {page_title}' 
              : '{page_title} management'}}
          </p>
        </div>
      </div>

      {{/* Main Content */}}
      <Tabs value={{activeTab}} onValueChange={{setActiveTab}} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">
            {{isRTL ? 'نظرة عامة' : 'Overview'}}
          </TabsTrigger>
          <TabsTrigger value="list">
            {{isRTL ? 'القائمة' : 'List'}}
          </TabsTrigger>
          <TabsTrigger value="add">
            {{isRTL ? 'إضافة' : 'Add New'}}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{{isRTL ? 'نظرة عامة' : 'Overview'}}</CardTitle>
              <CardDescription>
                {{isRTL 
                  ? 'معلومات عامة عن {page_title}' 
                  : 'General information about {page_title}'}}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                {{isRTL 
                  ? 'سيتم إضافة المحتوى هنا' 
                  : 'Content will be added here'}}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{{isRTL ? 'القائمة' : 'List'}}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                {{isRTL 
                  ? 'سيتم إضافة القائمة هنا' 
                  : 'List will be added here'}}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{{isRTL ? 'إضافة جديد' : 'Add New'}}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                {{isRTL 
                  ? 'سيتم إضافة النموذج هنا' 
                  : 'Form will be added here'}}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}}
"""
        
        with open(client_file, 'w', encoding='utf-8') as f:
            f.write(client_content)
        
        print(f"✅ Created: {client_file}")
    
    def create_api_route(self, route: str, description: str):
        """Create an API route"""
        
        # Create directory
        route_parts = route.strip('/').split('/')
        api_dir = self.project_root / 'src' / 'app' / Path(*route_parts)
        api_dir.mkdir(parents=True, exist_ok=True)
        
        # Create route.ts
        route_file = api_dir / 'route.ts'
        resource_name = route.split('/')[-1]
        
        route_content = f"""import {{ NextRequest, NextResponse }} from 'next/server';
import {{ createClient }} from '@/lib/supabase/server';

// GET - Fetch all {resource_name}
export async function GET(request: NextRequest) {{
  try {{
    const supabase = await createClient();
    
    const {{ data, error }} = await supabase
      .from('{resource_name}')
      .select('*')
      .order('created_at', {{ ascending: false }});
    
    if (error) {{
      return NextResponse.json(
        {{ error: error.message }},
        {{ status: 500 }}
      );
    }}
    
    return NextResponse.json({{ data }});
  }} catch (error) {{
    return NextResponse.json(
      {{ error: 'Internal server error' }},
      {{ status: 500 }}
    );
  }}
}}

// POST - Create new {resource_name.rstrip('s')}
export async function POST(request: NextRequest) {{
  try {{
    const supabase = await createClient();
    const body = await request.json();
    
    const {{ data, error }} = await supabase
      .from('{resource_name}')
      .insert([body])
      .select()
      .single();
    
    if (error) {{
      return NextResponse.json(
        {{ error: error.message }},
        {{ status: 500 }}
      );
    }}
    
    return NextResponse.json({{ data }}, {{ status: 201 }});
  }} catch (error) {{
    return NextResponse.json(
      {{ error: 'Internal server error' }},
      {{ status: 500 }}
    );
  }}
}}

// PUT - Update {resource_name.rstrip('s')}
export async function PUT(request: NextRequest) {{
  try {{
    const supabase = await createClient();
    const body = await request.json();
    const {{ id, ...updates }} = body;
    
    if (!id) {{
      return NextResponse.json(
        {{ error: 'ID is required' }},
        {{ status: 400 }}
      );
    }}
    
    const {{ data, error }} = await supabase
      .from('{resource_name}')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {{
      return NextResponse.json(
        {{ error: error.message }},
        {{ status: 500 }}
      );
    }}
    
    return NextResponse.json({{ data }});
  }} catch (error) {{
    return NextResponse.json(
      {{ error: 'Internal server error' }},
      {{ status: 500 }}
    );
  }}
}}

// DELETE - Delete {resource_name.rstrip('s')}
export async function DELETE(request: NextRequest) {{
  try {{
    const supabase = await createClient();
    const {{ searchParams }} = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {{
      return NextResponse.json(
        {{ error: 'ID is required' }},
        {{ status: 400 }}
      );
    }}
    
    const {{ error }} = await supabase
      .from('{resource_name}')
      .delete()
      .eq('id', id);
    
    if (error) {{
      return NextResponse.json(
        {{ error: error.message }},
        {{ status: 500 }}
      );
    }}
    
    return NextResponse.json({{ message: 'Deleted successfully' }});
  }} catch (error) {{
    return NextResponse.json(
      {{ error: 'Internal server error' }},
      {{ status: 500 }}
    );
  }}
}}
"""
        
        with open(route_file, 'w', encoding='utf-8') as f:
            f.write(route_content)
        
        print(f"✅ Created: {route_file}")
    
    def create_pages(self, priority_filter=None):
        """Create missing dashboard pages"""
        report = self.load_report()
        if not report:
            return
        
        print("\n🚀 Creating missing pages...\n")
        
        for page in report['missing_pages']:
            if page['page_type'] != 'page':
                continue
            
            if priority_filter and page['priority'] != priority_filter:
                continue
            
            print(f"Creating {page['route']} ({page['priority']} priority)...")
            self.create_dashboard_page(page['route'], page['suggested_component'])
            print()
    
    def create_apis(self):
        """Create missing API routes"""
        report = self.load_report()
        if not report:
            return
        
        print("\n🚀 Creating missing API routes...\n")
        
        for page in report['missing_pages']:
            if page['page_type'] != 'api':
                continue
            
            print(f"Creating {page['route']}...")
            self.create_api_route(page['route'], page['reason'])
            print()
    
    def run(self, create_pages=True, create_apis=False, priority=None):
        """Run the creation process"""
        print("🚀 Starting Page Creator...")
        print(f"📁 Project Root: {self.project_root.absolute()}\n")
        
        if create_pages:
            self.create_pages(priority)
        
        if create_apis:
            self.create_apis()
        
        print("\n✨ Creation complete!")
        print("\n💡 Next steps:")
        print("1. Review the created files")
        print("2. Customize the content")
        print("3. Connect to Supabase")
        print("4. Test the pages")

def main():
    parser = argparse.ArgumentParser(description='Create missing pages and components')
    parser.add_argument('--pages', action='store_true', help='Create dashboard pages')
    parser.add_argument('--api', action='store_true', help='Create API routes')
    parser.add_argument('--priority', choices=['high', 'medium', 'low'], help='Filter by priority')
    parser.add_argument('--all', action='store_true', help='Create everything')
    
    args = parser.parse_args()
    
    # Default to creating pages if no option specified
    if not args.pages and not args.api and not args.all:
        args.pages = True
    
    if args.all:
        args.pages = True
        args.api = True
    
    creator = PageCreator()
    creator.run(
        create_pages=args.pages,
        create_apis=args.api,
        priority=args.priority
    )

if __name__ == "__main__":
    main()
