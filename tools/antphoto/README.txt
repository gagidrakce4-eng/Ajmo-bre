Photo-ant cutout pipeline (AntPhoto, src/antPhoto.tsx). Sources + licenses: public/ant/photo/credits.json.
1) download originals (iNat photo 429264143 worker, 606929353 queen) into an empty dir
2) python3 rembg_mask.py worker.jpg m5.png queen.jpg m24.png          (isnet-general-use)
3) python3 extract.py worker.jpg m5.png OUT_W polys      ; python3 extract.py queen.jpg m24.png OUT_Q polys_q
   (polys*.py = hand-measured source-px polygons: body layers, leg-over-body regions to fill + clone offsets, strip axes, pivots)
4) python3 publish.py OUT_W worker public/ant/photo src/antPhotoData.ts ; same for OUT_Q queen
