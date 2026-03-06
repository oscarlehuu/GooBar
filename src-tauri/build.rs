use std::path::Path;

/// Loads GooBar's local env file so desktop builds can bundle OAuth credentials.
fn load_local_env_file(path: &Path) {
    println!("cargo:rerun-if-changed={}", path.display());

    if !path.exists() {
        return;
    }

    if let Ok(entries) = dotenvy::from_path_iter(path) {
        for entry in entries.flatten() {
            if std::env::var_os(&entry.0).is_none() {
                unsafe {
                    std::env::set_var(&entry.0, &entry.1);
                }
            }
        }
    }
}

/// Bundles optional Google OAuth credentials into the desktop build when present.
fn main() {
    let manifest_dir = Path::new(env!("CARGO_MANIFEST_DIR"));
    load_local_env_file(&manifest_dir.join(".env.local"));
    load_local_env_file(&manifest_dir.join("..").join(".env.local"));

    println!("cargo:rerun-if-env-changed=GOOBAR_GOOGLE_CLIENT_ID");
    println!("cargo:rerun-if-env-changed=GOOBAR_GOOGLE_CLIENT_SECRET");
    println!("cargo:rerun-if-env-changed=GOOGLE_WORKSPACE_CLI_CLIENT_ID");
    println!("cargo:rerun-if-env-changed=GOOGLE_WORKSPACE_CLI_CLIENT_SECRET");

    if let Some(client_id) = std::env::var("GOOBAR_GOOGLE_CLIENT_ID")
        .ok()
        .or_else(|| std::env::var("GOOGLE_WORKSPACE_CLI_CLIENT_ID").ok())
    {
        println!("cargo:rustc-env=GOOBAR_BUNDLED_GOOGLE_CLIENT_ID={client_id}");
    }

    if let Some(client_secret) = std::env::var("GOOBAR_GOOGLE_CLIENT_SECRET")
        .ok()
        .or_else(|| std::env::var("GOOGLE_WORKSPACE_CLI_CLIENT_SECRET").ok())
    {
        println!(
            "cargo:rustc-env=GOOBAR_BUNDLED_GOOGLE_CLIENT_SECRET={client_secret}"
        );
    }

    tauri_build::build()
}
