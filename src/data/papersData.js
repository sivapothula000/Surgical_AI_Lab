export const RESEARCH_PAPERS = [
  {
    id: 'rtdetr-2024',
    tag: 'CVPR 2024 · End-to-End Transformer Detector',
    accent: 'violet',
    title: 'DETRs Beat YOLOs on Real-time Object Detection (RT-DETR)',
    authors:
      'Yian Zhao, Wenyu Lv, Shangliang Xu, Jinman Wei, Guanzhong Wang, Qingqing Dang, Yi Liu, Jie Chen',
    venue: 'IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), 2024',
    url: 'https://arxiv.org/abs/2304.08069',
    linkLabel: 'arXiv:2304.08069',
    objective:
      'Overcome the high computational cost of traditional DETR encoders and eliminate the Non-Maximum Suppression (NMS) latency bottleneck found in YOLO detectors, enabling real-time end-to-end object detection.',
    contributions: [
      'Designed an Efficient Hybrid Encoder that decouples intra-scale interaction (AIFI self-attention applied only on high-level S5 features) from cross-scale fusion (CCFM convolutional RepC3 blocks).',
      'Introduced Uncertainty-Minimal Query Selection to initialize decoder object queries using encoder tokens with minimal discrepancy between localization and classification predictions.',
      'Enabled flexible inference speed adjustment by varying the number of active decoder layers at test time without retraining.',
    ],
    methodology:
      'CNN Backbone (HGNetv2 / ResNet) → AIFI (MHSA on S5) + CCFM (cross-scale fusion across S3, S4, S5) → Uncertainty-Minimal Top-K Query Selection → Multi-layer Transformer Decoder with deformable cross-attention and Hungarian 1-to-1 matching.',
    surgicalRelevance:
      'In crowded laparoscopic fields where surgical instruments cross or closely overlap, Greedy NMS in standard YOLO pipelines risks suppressing adjacent tools. RT-DETR provides native NMS-free 1-to-1 predictions and global S5 attention helpful under smoke or partial occlusion.',
  },
  {
    id: 'dbh-yolo-2024',
    tag: 'IJCARS 2024 · Feature-Separated Surgical Head',
    accent: 'cyan',
    title:
      'DBH-YOLO: a surgical instrument detection method based on feature separation in laparoscopic surgery',
    authors: 'Xiaoying Pan, Manrong Bi, Hao Wang, Chenyang Ma, Xianli He',
    venue:
      'International Journal of Computer Assisted Radiology and Surgery (IJCARS), 2024',
    url: 'https://doi.org/10.1007/s11548-024-03115-0',
    linkLabel: 'DOI: 10.1007/s11548-024-03115-0',
    objective:
      'Improve real-time laparoscopic surgical instrument localization and classification in complex intraoperative environments featuring motion blur, blood occlusion, variable illumination, and high inter-tool visual similarity.',
    contributions: [
      'Proposed a Dual-Branched Head (DBH) employing feature separation to resolve task conflicts between classification (tool identity) and spatial localization (bounding box edges).',
      'Formulated Overall Intersection over Union (OIoU) Loss to improve spatial bounding-box regression convergence.',
      'Curated and introduced the LGIL (Laparoscopic Gastric Cancer Resection Surgical Instrument Location) dataset alongside evaluations on m2cai16-tool-locations and the Onyeogulu dataset.',
    ],
    methodology:
      'YOLO-based backbone and neck paired with a feature-separated Dual-Branched Head (DBH) and OIoU bounding-box regression loss, validated across m2cai16-tool-locations, LGIL, and Onyeogulu laparoscopic benchmarks (reported mAP: 96.8%, 95.6%, and 98.4% respectively).',
    surgicalRelevance:
      'Directly highlights why decoupled/feature-separated detection heads matter in surgery: metallic shafts look nearly identical across classes, so separating classification features from localization features reduces misclassifications between similar instruments.',
  },
  {
    id: 'enhancing-yolo-2025',
    tag: 'IJCARS 2025 · Bifurcated Tool Detection',
    accent: 'orange',
    title:
      'Enhancing YOLO for laparoscopic tool detection: novel data augmentation and structural modifications addressing mis-detection of bifurcated targets',
    authors: 'Yuzhang Liu, Yuichiro Hayashi, Masahiro Oda, Kensaku Mori',
    venue:
      'International Journal of Computer Assisted Radiology and Surgery (IJCARS), Vol. 20, pp. 1899–1910, 2025',
    url: 'https://doi.org/10.1007/s11548-025-03352-x',
    linkLabel: 'DOI: 10.1007/s11548-025-03352-x',
    objective:
      'Address a critical failure mode of standard YOLO models in laparoscopy: the mis-detection and fragmented bounding of bifurcated (multi-pronged or split-jaw) surgical tools such as open forceps, dissectors, and scissors.',
    contributions: [
      'Introduced specialized RTM and MUP data augmentation strategies to expose detectors to diverse tool orientations, partial visibility, and bifurcated target appearances.',
      'Integrated SPD-Conv (Space-to-Depth Convolution) structural blocks into the YOLO architecture to preserve fine-grained spatial information typically lost during strided convolutions or pooling.',
      'Demonstrated improved detection reliability for bifurcated laparoscopic instruments on benchmark surgical datasets (including EndoVis).',
    ],
    methodology:
      'Replaces information-losing strided downsampling with SPD-Conv blocks (mapping spatial blocks into channel depth prior to non-strided convolution) combined with RTM and MUP domain-specific augmentations.',
    surgicalRelevance:
      'Directly informs both our Backbone analysis (why downsampling P1→P5 risks losing thin open scissor blades) and our Experiment Dashboard’s surgical augmentation evaluations.',
  },
];
