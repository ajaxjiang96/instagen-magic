import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from "@libs/auth";
import { i18n } from '../app/i18n-config';

// Import necessary items from your permissions library
import { can, Action, Subject, AppUser, Role } from "@libs/permissions"; 
import { hasValidSubscription } from "./subscriptionMiddleware";

// Define the structure for protected route configuration
interface ProtectedRouteConfig {
  pattern: RegExp;
  type: 'page' | 'api';
  // Permission required for access
  requiresAuth?: boolean; // Explicit authentication requirement
  requiredPermission?: {
    action: Action;
    subject: Subject; // Subject must be from the Subject enum
  };
  requiresSubscription?: boolean; // New field to indicate if route requires subscription
  isAuthRoute?: boolean; // Auth route that should redirect logged-in users
  redirectIfSubscribed?: boolean; // New field to redirect subscribed users (e.g., pricing page)
}

// --- Configuration for Protected Routes ---
// TODO: Adjust Subject values based on your @libs/permissions definitions.
const protectedRoutes: ProtectedRouteConfig[] = [
  // Auth routes - redirect logged-in users to home
  {
    pattern: new RegExp(`^\\/(${i18n.locales.join('|')})\\/signin$`),
    type: 'page',
    requiresAuth: false,
    isAuthRoute: true
  },
  {
    pattern: new RegExp(`^\\/(${i18n.locales.join('|')})\\/signup$`),
    type: 'page',
    requiresAuth: false,
    isAuthRoute: true
  },
  {
    pattern: new RegExp(`^\\/(${i18n.locales.join('|')})\\/forgot-password$`),
    type: 'page',
    requiresAuth: false,
    isAuthRoute: true
  },
  {
    pattern: new RegExp(`^\\/(${i18n.locales.join('|')})\\/reset-password$`),
    type: 'page',
    requiresAuth: false,
    isAuthRoute: true
  },
  
  // Note: Most other routes (dashboard, admin, etc.) have been removed.
  // Add new protected routes here as needed for your application.
];
// ----------------------------------------

export async function authMiddleware(request: NextRequest): Promise<NextResponse | undefined> {
  const pathname = request.nextUrl.pathname;

  const matchedRoute = protectedRoutes.find(route => route.pattern.test(pathname));

  if (!matchedRoute) {
    return undefined; 
  }

  // Handle auth routes: redirect logged-in users to home
  if (matchedRoute.isAuthRoute) {
    console.log(`🔐 Auth route detected: ${pathname}`);
    
    const requestHeaders = new Headers(request.headers);
    const session = await auth.api.getSession({
        headers: requestHeaders
    });

    if (session && session.user) {
      console.log(`↩️ User already authenticated, redirecting from ${pathname} to home`);
      const currentLocale = pathname.split('/')[1]; 
      const homeUrl = new URL(`/${currentLocale}`, request.url);
      return NextResponse.redirect(homeUrl);
    }
    
    console.log(`✅ Guest user accessing auth route: ${pathname}`);
    return undefined; // Allow access to auth route
  }

  console.log(`Protected route accessed: ${pathname}, Type: ${matchedRoute.type}`);
  const requestHeaders = new Headers(request.headers);
  const session = await auth.api.getSession({
      headers: requestHeaders
  });

  // --- 1. Authentication Check ---
  if (!session && matchedRoute.requiresAuth !== false) {
    console.log(`Authentication failed for: ${pathname}`);
    
    if (matchedRoute.type === 'page') {
      const currentLocale = pathname.split('/')[1]; 
      const loginUrl = new URL(`/${currentLocale}/signin`, request.url);
      return NextResponse.redirect(loginUrl);
    } else if (matchedRoute.type === 'api') {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }

  // --- 2. Subscription Check (if required) ---
  if (matchedRoute.requiresSubscription) {
    console.log(`Subscription check for: ${pathname}, User: ${session!.user?.id}`);
    const hasSubscription = await hasValidSubscription(session!.user?.id!);
    console.log('hasSubscription', hasSubscription);
    
    if (!hasSubscription) {
      // Since pricing page is removed, redirect to home or show error
      console.log(`Subscription check failed for: ${pathname}, User: ${session!.user?.id}`);
       return new NextResponse('Subscription required', { status: 402 });
    }
  }

  // --- 2.5. Redirect If Subscribed Check (e.g., pricing page) ---
  if (matchedRoute.redirectIfSubscribed && session) {
      // Logic removed as pricing page is gone
  }

  // --- 3. Authorization Check (Ability-Based) ---
  console.log(`Authentication successful for: ${pathname}, User: ${session?.user?.id || 'anonymous'}`);
  const requiredPermission = matchedRoute.requiredPermission;

  if (requiredPermission) {
    // If permission check is required but no session exists, deny access
    if (!session) {
      console.log(`Authorization failed (no session) for: ${pathname}`);
      if (matchedRoute.type === 'page') {
        const currentLocale = pathname.split('/')[1]; 
        const loginUrl = new URL(`/${currentLocale}/signin`, request.url);
        return NextResponse.redirect(loginUrl);
      } else if (matchedRoute.type === 'api') {
        return new NextResponse('Unauthorized', { status: 401 });
      }
      return; // This should never be reached, but adds safety
    }
    
    const userFromSession = session.user;
    
    if (!userFromSession) {
       console.log(`Authorization failed (user object missing in session) for: ${pathname}`);
       return new NextResponse('Forbidden: User information missing', { status: 403 });
    }

    // Map session.user to AppUser type expected by @libs/permissions
    // 确保所有必要的字段都被映射，如果缺少字段则使用默认值
    const appUser = {
      ...userFromSession,
      role: userFromSession.role as Role || Role.NORMAL
    } as AppUser;

    // Check permissions
    const hasPermission = can(appUser, requiredPermission.action, requiredPermission.subject);

    if (!hasPermission) {
      console.log(`Authorization failed (insufficient permissions) for user ${userFromSession.id} on ${pathname} (Action: ${requiredPermission.action}, Subject: ${requiredPermission.subject})`);
      return new NextResponse('Forbidden', { status: 403 });
    }
    console.log(`Authorization successful (permissions check passed) for user ${userFromSession.id} on ${pathname}`);
  } else {
    console.log(`No specific permission required for: ${pathname}`);
  }

  return undefined; 
}