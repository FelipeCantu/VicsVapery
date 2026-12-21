#!/bin/sh
# Build step: copy the stock pool photos into site/photos.
# First choice: the same cropped files the earlier pool site used. Fallback: the originals on Wikimedia Commons
# (credits on the About page). A file is only kept if it is really an image.
set -u
cd site/photos
UA="SaltglassDesignStudy/1.0 (portfolio build script)"
get() { # name commons-file
  for size in "" "-900"; do
    out="$1$size.webp"
    curl -fsSL -A "$UA" -o "$out" "https://pools-by-vic.vercel.app/photos/$1$size.webp" 2>/dev/null
    if ! head -c 4 "$out" 2>/dev/null | grep -q RIFF; then
      w=1400; [ "$size" = "-900" ] && w=900
      curl -fsSL -A "$UA" -o "$out" "https://commons.wikimedia.org/wiki/Special:FilePath/$2?width=$w" || echo "could not fetch $out"
    fi
    echo "$out $(wc -c < "$out" 2>/dev/null) bytes"
  done
}
get pool-floor "Reflets_de_la_lumi%C3%A8re_sur_la_surface_d%27une_piscine.JPG"
get palm-pool "The_backyard_with_a_swimming_pool_of_a_house_in_Corinda,_Queensland.jpg"
get still-pool "Backyard_swimming_pool_in_Queensland.JPG"
get kidney-pool "Backyardpool.jpg"
get pool-cover "Poolcover.jpg"
get stone-spa "Small_hot_tub_(8952293354).jpg"
get return-jet "Water_flowing_steadily_into_a_vibrant_blue_swimming_pool_during_a_sunny_day.jpg"
