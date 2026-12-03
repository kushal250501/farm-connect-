import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, full_name, role, farm } = body;

    if (!email || !password || !full_name || !role) {
      return NextResponse.json(
        { error: "Missing required account fields." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Create user with admin client and email_confirm: true
    // This auto-confirms the email and completely bypasses Supabase's email rate limits
    const { data: authData, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name,
        role,
      },
    });

    let userId = authData?.user?.id;

    if (createError) {
      // If the email was already registered (e.g. from an earlier failed attempt that hit the rate limit)
      if (
        createError.message.includes("already been registered") ||
        createError.message.includes("already exists")
      ) {
        const { data: usersList } = await admin.auth.admin.listUsers();
        const existingUser = usersList?.users?.find(
          (u) => u.email?.toLowerCase() === email.toLowerCase()
        );

        if (existingUser) {
          // Auto-confirm the existing user account and update password so they can log in
          const { error: updateError } = await admin.auth.admin.updateUserById(
            existingUser.id,
            {
              password,
              email_confirm: true,
              user_metadata: { full_name, role },
            }
          );
          if (updateError) {
            return NextResponse.json(
              { error: "An account with this email already exists. Please log in instead." },
              { status: 409 }
            );
          }
          userId = existingUser.id;
        } else {
          return NextResponse.json(
            { error: "An account with this email already exists. Please log in instead." },
            { status: 409 }
          );
        }
      } else {
        return NextResponse.json(
          { error: createError.message },
          { status: 400 }
        );
      }
    }

    if (!userId) {
      return NextResponse.json(
        { error: "Could not create or retrieve user account." },
        { status: 500 }
      );
    }

    // Upsert into profiles table
    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        email,
        full_name,
        role,
      },
      { onConflict: "id" }
    );

    if (profileError) {
      return NextResponse.json(
        { error: `Profile error: ${profileError.message}` },
        { status: 500 }
      );
    }

    // If farmer, create/update producer row
    if (role === "farmer" && farm) {
      const townName = typeof farm.town === "string" ? farm.town : farm.town?.name || "";
      const lat = typeof farm.town === "object" ? farm.town?.lat || 15.3173 : 15.3173;
      const lng = typeof farm.town === "object" ? farm.town?.lng || 75.7139 : 75.7139;

      const { error: producerError } = await admin.from("producers").upsert(
        {
          profile_id: userId,
          farm_name: farm.farm_name,
          bio: farm.bio || null,
          address: farm.address,
          town: townName,
          lat,
          lng,
          photo_url: farm.photo_url || null,
        },
        { onConflict: "profile_id" }
      );

      if (producerError) {
        return NextResponse.json(
          { error: `Producer error: ${producerError.message}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, userId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal signup error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
