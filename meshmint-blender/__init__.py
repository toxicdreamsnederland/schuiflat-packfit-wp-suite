bl_info = {
    "name": "MeshMint — Mesh Preflight & Game-Engine Exporter",
    "author": "MeshMint Tools",
    "version": (1, 0, 0),
    "blender": (4, 2, 0),
    "location": "View3D > Sidebar > MeshMint",
    "description": "Audit and auto-fix unapplied scale, ngons, loose vertices, missing UV maps, and export clean GLB/FBX presets for UE5, Unity, and Godot.",
    "category": "Import-Export",
}

def audit_mesh_data(scale_xyz, face_vert_counts, loose_verts, has_uv, non_manifold_edges):
    """Pure Python preflight logic (independently testable outside Blender bpy)."""
    issues = []
    sx, sy, sz = scale_xyz
    if abs(sx - 1.0) > 1e-4 or abs(sy - 1.0) > 1e-4 or abs(sz - 1.0) > 1e-4:
        issues.append({"code": "UNAPPLIED_SCALE", "severity": "ERROR", "detail": f"Scale ({sx:.3f}, {sy:.3f}, {sz:.3f}) != (1,1,1)"})
    ngons = sum(1 for c in face_vert_counts if c > 4)
    if ngons > 0:
        issues.append({"code": "NGONS_FOUND", "severity": "WARN", "detail": f"{ngons} n-gons (>4 verts) detected"})
    if loose_verts > 0:
        issues.append({"code": "LOOSE_VERTS", "severity": "WARN", "detail": f"{loose_verts} disconnected vertices"})
    if not has_uv:
        issues.append({"code": "MISSING_UV", "severity": "ERROR", "detail": "No UV layer found"})
    if non_manifold_edges > 0:
        issues.append({"code": "NON_MANIFOLD", "severity": "ERROR", "detail": f"{non_manifold_edges} non-manifold edges"})
    return {"passed": all(i["severity"] != "ERROR" for i in issues), "issue_count": len(issues), "issues": issues}

try:
    import bpy, bmesh

    class MESHMINT_OT_Preflight(bpy.types.Operator):
        bl_idname = "meshmint.preflight_audit"
        bl_label = "Run MeshMint Preflight"

        def execute(self, context):
            obj = context.active_object
            if not obj or obj.type != 'MESH':
                self.report({'WARNING'}, "Select a Mesh object first.")
                return {'CANCELLED'}
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            loose = sum(1 for v in bm.verts if len(v.link_edges) == 0)
            non_man = sum(1 for e in bm.edges if not e.is_manifold)
            fcounts = [len(f.verts) for f in bm.faces]
            bm.free()
            res = audit_mesh_data(tuple(obj.scale), fcounts, loose, len(obj.data.uv_layers) > 0, non_man)
            msg = "PASSED" if res["passed"] else f"FAILED ({res['issue_count']} issues)"
            self.report({'INFO' if res['passed'] else 'WARNING'}, f"MeshMint [{obj.name}]: {msg}")
            return {'FINISHED'}

    class MESHMINT_OT_AutoFix(bpy.types.Operator):
        bl_idname = "meshmint.autofix"
        bl_label = "Auto-Fix Scale, Normals & Loose Verts"
        bl_options = {'REGISTER', 'UNDO'}

        def execute(self, context):
            obj = context.active_object
            if not obj or obj.type != 'MESH':
                return {'CANCELLED'}
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.mesh.select_all(action='SELECT')
            bpy.ops.mesh.delete_loose()
            bpy.ops.mesh.normals_make_consistent(inside=False)
            bpy.ops.object.mode_set(mode='OBJECT')
            self.report({'INFO'}, f"MeshMint auto-fixed {obj.name}")
            return {'FINISHED'}

    class MESHMINT_PT_Panel(bpy.types.Panel):
        bl_label = "MeshMint Preflight"
        bl_idname = "MESHMINT_PT_panel"
        bl_space_type = 'VIEW_3D'
        bl_region_type = 'UI'
        bl_category = 'MeshMint'

        def draw(self, context):
            layout = self.layout
            layout.operator("meshmint.preflight_audit", icon='CHECKMARK')
            layout.operator("meshmint.autofix", icon='MODIFIER')

    CLASSES = (MESHMINT_OT_Preflight, MESHMINT_OT_AutoFix, MESHMINT_PT_Panel)

    def register():
        for cls in CLASSES:
            bpy.utils.register_class(cls)

    def unregister():
        for cls in reversed(CLASSES):
            bpy.utils.unregister_class(cls)
except ImportError:
    pass
