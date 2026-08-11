import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.ADMIN_EMAIL || "admin@atimkhana.local";
const adminPassword = process.env.ADMIN_PASSWORD;

if (!supabaseUrl || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

if (!adminPassword) {
  console.error("Missing ADMIN_PASSWORD in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: listData, error: listError } =
    await supabase.auth.admin.listUsers();

  if (listError) {
    console.error("Failed to list users:", listError.message);
    process.exit(1);
  }

  const existing = listData.users.find((user) => user.email === adminEmail);

  if (existing) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      existing.id,
      { password: adminPassword, email_confirm: true }
    );

    if (updateError) {
      console.error("Failed to update admin user:", updateError.message);
      process.exit(1);
    }

    console.log(`Admin user updated: ${adminEmail} (login with username: admin)`);
    return;
  }

  const { error: createError } = await supabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
  });

  if (createError) {
    console.error("Failed to create admin user:", createError.message);
    process.exit(1);
  }

  console.log(`Admin user created: ${adminEmail} (login with username: admin)`);
}

main();
