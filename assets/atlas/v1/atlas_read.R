# Read local Human Mechanical Atlas data. See bindings.txt for example calls.
atlas_read <- function(site = "", activity = "", root = ".") {
  if (!requireNamespace("jsonlite", quietly = TRUE))
    stop("Install the jsonlite package before using atlas_read.")
  read_local <- function(name) {
    path <- normalizePath(file.path(root, name), mustWork = TRUE)
    jsonlite::fromJSON(path, simplifyVector = FALSE)
  }
  a <- read_local("atlas.json")
  rows <- lapply(a$observations, function(obs) {
    test <- a$tests[[obs$test]]
    if (is.null(test)) stop("Missing test for ", obs$id)
    c(obs, test[c("site", "source", "subject", "regime", "protocol")])
  })
  names_at <- vapply(rows, `[[`, "", "site")
  out <- list(atlas = a, sites = sort(unique(names_at)), evidence = rows)
  site <- trimws(site)
  if (nzchar(site)) {
    out$evidence <- rows[tolower(names_at) == tolower(site)]
    if (!length(out$evidence)) stop("Unknown evidence site: ", site)
  }
  activity <- trimws(activity)
  if (!nzchar(activity)) return(out)
  d <- read_local("contact.json")
  matches <- Filter(function(x) tolower(activity) %in% tolower(c(x$id, x$activity)), d$cases)
  if (length(matches) != 1L) stop("Unknown or ambiguous knee load case: ", activity)
  k <- matches[[1L]]
  load <- Filter(function(x) x$id == k$id, rows)
  if (length(load) != 1L || load[[1]]$unit != "BW" ||
      load[[1]]$value != k$bw || a$sources[[load[[1]]$source]]$doi != d$doi)
    stop("The case does not match the published load.")
  dims <- unlist(d$dims)
  grid <- function(v) {
    stopifnot(length(v) == prod(dims))
    matrix(unlist(v), nrow = dims[2], ncol = dims[1], byrow = TRUE)
  }
  region <- grid(d$labels)
  pressure <- function(v) {
    z <- grid(v)
    z[region == 0] <- NA_real_
    z
  }
  out$load <- load[[1]]
  out$simulation <- k[setdiff(names(k), c("base", "low", "high"))]
  out$settings <- d[setdiff(names(d), c("labels", "cases"))]
  out$region <- region
  out$base_MPa <- pressure(k$base)
  out$p05_MPa <- pressure(k$low)
  out$p95_MPa <- pressure(k$high)
  out
}
